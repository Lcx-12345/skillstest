/* ============================================================
   NOVA BLOG - 文章详情页逻辑 (pages/detail.js)
   功能：文章头信息 / 正文块渲染(语法高亮+图片预览) / 点赞收藏分享 /
   上一篇下一篇 / 关联推荐 / 阅读设置面板 / 悬浮目录 / 阅读进度 /
   阅读时长统计 / 评论系统(校验+防刷+滚动加载+删除)
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /* ============================================================
     阅读设置档位表 —— 必须定义在 NB.boot 调用之前
     四组设置：字号 / 行间距 / 字间距 / 背景亮度，档位存 nb_settings
     ============================================================ */
  var RS_OPTS = [
    { key: 'readerFs',  label: '🔠 字号',    vals: [14, 16, 18, 20],        fmt: function (v) { return v + 'px'; } },
    { key: 'readerLh',  label: '↕️ 行间距',  vals: [160, 190, 220, 250],    fmt: function (v) { return (v / 100).toFixed(1); } },
    { key: 'readerLs',  label: '↔️ 字间距',  vals: [0, 0.5, 1, 2],          fmt: function (v) { return v + 'px'; } },
    { key: 'readerDim', label: '🌙 背景亮度', vals: [0, 10, 22, 38],         fmt: function (v) { return v === 0 ? '标准' : '暗化' + v + '%'; } }
  ];

  /* ============================================================
     极简语法高亮：单趟扫描，注释/字符串优先吞并，避免关键词误染
     ============================================================ */
  var HL_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d[\w.]*)\b|\b(function|return|const|let|var|if|else|for|while|do|await|async|new|class|extends|import|export|from|of|in|type|interface|true|false|null|undefined|this|fn|pub|struct|impl|use|match|switch|case|break|continue|try|catch|throw|typeof|instanceof|delete|void|yield|static|get|set)\b/g;
  function hl(code) {
    var out = '', last = 0, m;
    HL_RE.lastIndex = 0;
    while ((m = HL_RE.exec(code))) {
      out += u.esc(code.slice(last, m.index));
      if (m[1])      out += '<span class="tok-com">' + u.esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + u.esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tok-num">' + u.esc(m[3]) + '</span>';
      else           out += '<span class="tok-key">' + u.esc(m[4]) + '</span>';
      last = m.index + m[0].length;
    }
    out += u.esc(code.slice(last));
    return out;
  }

  /* ============================================================
     正文块渲染：p/h2/h3/quote/ul/ol/code/img 七种块
     p 的 x 字段为可信种子数据（可含 strong/em 内联标签）
     ============================================================ */
  function renderContent(a) {
    var box = u.$('#article-content');
    var html = '';
    var h2Idx = 0;
    a.content.forEach(function (b) {
      if (b.t === 'p') {
        html += '<p>' + b.x + '</p>';
      } else if (b.t === 'h2') {
        h2Idx++;
        html += '<h2 id="sec-' + h2Idx + '" data-sec="' + h2Idx + '">' + u.esc(b.x) + '</h2>';
      } else if (b.t === 'h3') {
        html += '<h3>' + u.esc(b.x) + '</h3>';
      } else if (b.t === 'quote') {
        html += '<blockquote>' + u.esc(b.x) + '</blockquote>';
      } else if (b.t === 'ul') {
        html += '<ul>' + b.items.map(function (it) { return '<li>' + u.esc(it) + '</li>'; }).join('') + '</ul>';
      } else if (b.t === 'ol') {
        html += '<ol>' + b.items.map(function (it) { return '<li>' + u.esc(it) + '</li>'; }).join('') + '</ol>';
      } else if (b.t === 'code') {
        html += '<div class="code-block">' +
          '<div class="code-head"><span>💻 ' + u.esc(b.lang || 'code') + '</span>' +
          '<button class="copy-code" data-code="' + u.esc(b.code).replace(/"/g, '&quot;') + '">📋 复制代码</button></div>' +
          '<pre>' + hl(b.code) + '</pre></div>';
      } else if (b.t === 'img') {
        html += '<img class="content-img" loading="lazy" src="' + w.NOVA_IMG(b.seed) + '" alt="' + u.esc(b.alt || '配图') + '">';
      }
    });
    box.innerHTML = html;

    /* ---------- 交互：复制代码按钮 / 图片全屏预览 ---------- */
    box.addEventListener('click', function (e) {
      var copyBtn = e.target.closest('.copy-code');
      if (copyBtn) {
        var raw = copyBtn.getAttribute('data-code').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
        NB.ui.copy(raw, '代码已复制到剪贴板');
        return;
      }
      var img = e.target.closest('.content-img');
      if (img) NB.ui.previewImage(img.src, img.alt);
    });
    return h2Idx;
  }

  /* ============================================================
     文章头信息 + 数据统计
     ============================================================ */
  function renderHero(a) {
    var box = u.$('#detail-hero');
    box.innerHTML =
      '<h1 class="detail-title">' + u.esc(a.title) + '</h1>' +
      '<div class="detail-meta">' +
      '  <span class="dm-item">✍️ 作者 <b>' + u.esc(a.author) + '</b></span>' +
      '  <span class="dm-item">📂 <b>' + u.esc(a.category) + '</b></span>' +
      '  <span class="dm-item">🕐 发布 ' + a.publishTime.slice(0, 10) + '</span>' +
      '  <span class="dm-item">✏️ 更新 ' + a.updateTime.slice(0, 10) + '</span>' +
      '  <span class="dm-item">👁 阅读 <b>' + u.fmtNum(a.reads) + '</b></span>' +
      '  <span class="dm-item">❤ 点赞 <b id="dm-likes">' + u.fmtNum(a.likes) + '</b></span>' +
      '  <span class="dm-item">💬 评论 <b id="dm-comments">' + NB.data.commentsCount(a.id) + '</b></span>' +
      '  <span class="dm-item">⭐ 收藏 <b>' + u.fmtNum(a.favs) + '</b></span>' +
      '</div>' +
      '<div class="detail-tags">' + a.tags.map(function (t) { return '<span class="badge badge-accent">🏷️ ' + u.esc(t) + '</span>'; }).join('') + '</div>';
  }

  /* ============================================================
     操作条：点赞（双向 + 心跳动画）/ 收藏 / 复制链接 / 分享
     ============================================================ */
  function renderActions(a) {
    var box = u.$('#action-bar');
    var liked = NB.data.isLiked(a.id), faved = NB.data.isFav(a.id);
    box.innerHTML =
      '<button class="action-btn' + (liked ? ' liked' : '') + '" id="btn-like"><span class="ico">❤</span><span id="like-text">' + (liked ? '已点赞' : '点赞') + '</span></button>' +
      '<button class="action-btn' + (faved ? ' faved' : '') + '" id="btn-fav"><span class="ico">⭐</span><span>' + (faved ? '已收藏' : '收藏') + '</span></button>' +
      '<button class="action-btn" id="btn-copy-link"><span class="ico">🔗</span><span>复制链接</span></button>' +
      '<button class="action-btn" id="btn-share"><span class="ico">📣</span><span>分享</span></button>';

    // 点赞：toggleLike 自带 600ms 防连点，双向切换实时变更计数
    u.$('#btn-like').addEventListener('click', function () {
      var r = NB.data.toggleLike(a.id);
      if (!r.ok) { NB.ui.toast(r.msg, 'warn'); NB.audio.play('error'); return; }
      var btn = u.$('#btn-like');
      btn.classList.toggle('liked', r.liked);
      u.$('#like-text', btn).textContent = r.liked ? '已点赞' : '点赞';
      u.$('#dm-likes').textContent = u.fmtNum(r.count);
      NB.audio.play('like');
      u.vibrate(15);
      NB.ui.toast(r.liked ? '点赞成功，感谢支持' : '已取消点赞', r.liked ? 'success' : 'info');
    });
    // 收藏：变色标记，收藏页统一管理
    u.$('#btn-fav').addEventListener('click', function () {
      var r = NB.data.toggleFav(a.id);
      var btn = u.$('#btn-fav');
      btn.classList.toggle('faved', r.faved);
      btn.querySelector('span:last-child').textContent = r.faved ? '已收藏' : '收藏';
      NB.audio.play('fav');
      u.vibrate(15);
      NB.ui.toast(r.faved ? '已加入收藏舱 ⭐' : '已移出收藏', r.faved ? 'success' : 'info');
    });
    // 复制链接：弹分享成功提示
    u.$('#btn-copy-link').addEventListener('click', function () {
      NB.ui.copy(w.location.href, '文章链接已复制，快去分享吧');
    });
    // 分享：优先系统分享面板，不支持时降级复制
    u.$('#btn-share').addEventListener('click', function () {
      if (w.navigator.share) {
        w.navigator.share({ title: a.title, text: a.excerpt, url: w.location.href }).catch(function () { /* 用户取消 */ });
      } else {
        NB.ui.copy('【' + a.title + '】' + w.location.href, '分享内容已复制');
      }
    });
  }

  /* ============================================================
     上一篇 / 下一篇 + 关联推荐
     ============================================================ */
  function renderPrevNext(a) {
    var sib = NB.data.siblings(a.id);
    var box = u.$('#prev-next');
    box.innerHTML =
      (sib.prev
        ? '<div class="pn-card" data-goto="' + sib.prev.id + '"><div class="pn-label">← 上一篇</div><div class="pn-title">' + u.esc(sib.prev.title) + '</div></div>'
        : '<div class="pn-card" style="opacity:.45;cursor:default"><div class="pn-label">← 上一篇</div><div class="pn-title">已经是第一篇啦</div></div>') +
      (sib.next
        ? '<div class="pn-card next" data-goto="' + sib.next.id + '"><div class="pn-label">下一篇 →</div><div class="pn-title">' + u.esc(sib.next.title) + '</div></div>'
        : '<div class="pn-card next" style="opacity:.45;cursor:default"><div class="pn-label">下一篇 →</div><div class="pn-title">已经是最新一篇啦</div></div>');
    box.onclick = function (e) {
      var card = e.target.closest('[data-goto]');
      if (card) NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-goto'));
    };
  }

  /** 关联推荐：标签重叠度最高的 n 篇 */
  function renderRelated(a) {
    var box = u.$('#related-box');
    var list = NB.data.related(a, 3);
    if (!list.length) { box.innerHTML = ''; return; }
    box.innerHTML = '<h2 class="section-title">🛰️ 关联推荐 <span class="sub">与本文主题相近的信号</span></h2>' +
      list.map(function (r) {
        return '<div class="pn-card" data-goto="' + r.id + '" style="margin-bottom:12px;display:flex;align-items:center;gap:14px">' +
          '<div style="flex:none;width:64px;height:44px;border-radius:9px;background:' + r.cover + '"></div>' +
          '<div style="flex:1;min-width:0"><div class="pn-title" style="white-space:normal">' + u.esc(r.title) + '</div>' +
          '<div style="margin-top:4px;font-size:12px;color:var(--text2)">❤ ' + u.fmtNum(r.likes) + ' · 👁 ' + u.fmtNum(r.reads) + '</div></div></div>';
      }).join('');
    box.onclick = function (e) {
      var card = e.target.closest('[data-goto]');
      if (card) NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-goto'));
    };
  }

  /* ============================================================
     评论系统：表单校验 / 防刷 / 滚动加载 / 本人删除
     ============================================================ */
  var shownComments = 4;                 // 滚动加载：已展示条数
  /** 评论表单：昵称预填（记忆昵称）+ 实时字数计数 */
  function renderCommentForm(a) {
    var box = u.$('#comment-form');
    var nick = NB.data.settings().nick;
    box.innerHTML =
      '<div class="form-row" style="margin-top:0">' +
      '  <input class="input-nova" id="c-nick" type="text" maxlength="' + NB.CFG.nickMax + '" placeholder="你的昵称（必填）" value="' + u.esc(nick) + '">' +
      '</div>' +
      '<div class="form-row">' +
      '  <textarea class="input-nova" id="c-content" maxlength="' + NB.CFG.commentMax + '" placeholder="说点什么吧…（' + NB.CFG.commentMin + '~' + NB.CFG.commentMax + ' 字）"></textarea>' +
      '</div>' +
      '<div class="form-foot">' +
      '  <span class="char-count" id="c-count">0 / ' + NB.CFG.commentMax + '</span>' +
      '  <button class="btn btn-primary" id="c-submit">🚀 发射评论</button>' +
      '</div>';
    // 字数实时计数（超过上限标红）
    u.$('#c-content', box).addEventListener('input', function () {
      var n = this.value.length;
      var c = u.$('#c-count', box);
      c.textContent = n + ' / ' + NB.CFG.commentMax;
      c.classList.toggle('over', n > NB.CFG.commentMax);
    });
    u.$('#c-submit', box).addEventListener('click', function () {
      var nickV = u.$('#c-nick', box).value;
      var content = u.$('#c-content', box).value;
      var r = NB.data.addComment(a.id, nickV, content);
      if (!r.ok) { NB.ui.toast(r.msg, 'error'); NB.audio.play('error'); u.vibrate(30); return; }
      NB.audio.play('submit');
      u.vibrate(20);
      NB.ui.toast('评论发射成功 🛰️', 'success');
      u.$('#c-content', box).value = '';
      u.$('#c-count', box).textContent = '0 / ' + NB.CFG.commentMax;
      shownComments = 4;                 // 新评论即时可见：重置滚动加载窗口
      renderComments(a);
      var dm = u.$('#dm-comments');
      if (dm) dm.textContent = NB.data.commentsCount(a.id);
    });
  }

  /** 评论列表渲染（滚动加载：每次多展示 4 条） */
  function renderComments(a) {
    var list = NB.data.comments(a.id);
    var listBox = u.$('#comment-list');
    var empty = u.$('#comment-empty');
    u.$('#comment-count-label').textContent = '共 ' + list.length + ' 条';
    if (!list.length) {
      listBox.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    var slice = list.slice(0, shownComments);
    listBox.innerHTML = slice.map(function (c, i) {
      var hue = u.hueOf(c.nick);   // 昵称哈希 → 稳定头像色相
      return '<div class="comment-item">' +
        '<span class="c-avatar" style="--h:' + hue + '">' + u.esc(c.nick.charAt(0).toUpperCase()) + '</span>' +
        '<div class="c-main">' +
        '  <div class="c-nick">' + u.esc(c.nick) + (c.mine ? '<span class="mine-tag">我</span>' : '') + '</div>' +
        '  <div class="c-time">#' + (i + 1) + ' 楼 · ' + c.time + '</div>' +
        '  <div class="c-content">' + u.esc(c.content) + '</div>' +
        (c.mine ? '<div class="c-ops"><button class="c-del" data-cid="' + c.id + '">🗑 删除</button></div>' : '') +
        '</div></div>';
    }).join('');

    /* 删除本人评论（确认弹窗防误触） */
    listBox.onclick = function (e) {
      var del = e.target.closest('.c-del');
      if (!del) return;
      var cid = del.getAttribute('data-cid');
      NB.ui.confirm({ title: '删除评论', icon: '🗑', text: '确定删除这条你发表的评论吗？', okText: '删除' })
        .then(function (yes) {
          if (!yes) return;
          NB.data.removeComment(a.id, cid);
          NB.ui.toast('评论已删除', 'success');
          renderComments(a);
          var dm = u.$('#dm-comments');
          if (dm) dm.textContent = NB.data.commentsCount(a.id);
        });
    };

    /* 滚动加载：哨兵进入视口且还有余量时追加展示数 */
    var sentinel = u.$('#comment-sentinel');
    if (shownComments < list.length && 'IntersectionObserver' in w) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && shownComments < list.length) {
          shownComments += 4;
          renderComments(a);
        }
      }, { rootMargin: '60px' });
      io.observe(sentinel);
    }
  }

  /* ============================================================
     阅读设置面板：四组档位切换，实时生效并持久化
     ============================================================ */
  function renderReaderSettings(a) {
    var box = u.$('#reader-settings');
    var s = NB.data.settings();
    var html = '<h3 class="side-title">🎛️ 阅读设置</h3>';
    RS_OPTS.forEach(function (opt) {
      html += '<div class="rs-row"><div class="rs-label">' + opt.label + '</div><div class="seg-group">';
      opt.vals.forEach(function (v) {
        html += '<button class="seg-btn' + (Number(s[opt.key]) === v ? ' active' : '') + '" data-rs="' + opt.key + '" data-val="' + v + '">' + opt.fmt(v) + '</button>';
      });
      html += '</div></div>';
    });
    box.innerHTML = html;
    applyReaderSettings(a);
    // 档位点击：切换 active + 应用 + 持久化
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      var key = btn.getAttribute('data-rs');
      var val = Number(btn.getAttribute('data-val'));
      u.$$('.seg-btn', box).forEach(function (b) {
        if (b.getAttribute('data-rs') === key) b.classList.toggle('active', b === btn);
      });
      var patch = {}; patch[key] = val;
      NB.data.setSetting(patch);
      applyReaderSettings(a);
      NB.audio.play('toggle');
    });
  }

  /** 应用阅读设置到正文容器（CSS 变量驱动） */
  function applyReaderSettings(a) {
    var s = NB.data.settings();
    var content = u.$('#article-content');
    if (!content) return;
    content.style.setProperty('--reader-fs', s.readerFs + 'px');
    content.style.setProperty('--reader-lh', String(s.readerLh / 100));
    content.style.setProperty('--reader-ls', s.readerLs + 'px');
    content.style.setProperty('--dim', String(s.readerDim));
    content.classList.toggle('dim', s.readerDim > 0);   // 夜间护眼模式
  }

  /* ============================================================
     悬浮目录：自动抓取 h2 生成，滚动高亮 + 精准锚点跳转
     ============================================================ */
  function initTOC() {
    var list = u.$('#toc-list');
    var heads = u.$$('#article-content h2');
    if (!heads.length) { u.$('#toc-panel').style.display = 'none'; return; }
    list.innerHTML = heads.map(function (h) {
      return '<a class="toc-item" data-sec="' + h.getAttribute('data-sec') + '">' + u.esc(h.textContent) + '</a>';
    }).join('');
    // 点击目录条目：精准滚动到对应段落（预留吸顶导航高度）
    list.addEventListener('click', function (e) {
      var item = e.target.closest('.toc-item');
      if (!item) return;
      var h = u.$('#sec-' + item.getAttribute('data-sec'));
      if (h) u.scrollTo(h, 86);
    });
    // 滚动监听：目录高亮 + 顶部阅读进度百分比
    var content = u.$('#article-content');
    var onScroll = u.throttle(function () {
      var y = w.scrollY + 120;
      var cur = 0;
      heads.forEach(function (h) { if (h.offsetTop <= y) cur = Number(h.getAttribute('data-sec')); });
      u.$$('.toc-item', list).forEach(function (it) {
        it.classList.toggle('active', Number(it.getAttribute('data-sec')) === cur);
      });
      // 阅读进度：已滚过正文高度占比，同步到顶部进度条
      var total = content.offsetHeight - w.innerHeight * 0.6;
      var passed = Math.min(Math.max(w.scrollY + w.innerHeight * 0.5 - content.offsetTop, 0), Math.max(total, 1));
      NB.fx.progress(total > 0 ? (passed / total) * 100 : 0);
    }, 100);
    w.addEventListener('scroll', onScroll);
    onScroll();
  }

  /* ============================================================
     阅读时长统计：停留超过 10 秒计入有效阅读（离开/切后台时落盘）
     ============================================================ */
  function trackReadTime(a) {
    var start = Date.now();
    var saved = false;
    function save() {
      if (saved) return;
      saved = true;
      var secs = Math.floor((Date.now() - start) / 1000);
      if (secs >= NB.CFG.readPersistMs / 1000) NB.data.recordRead(a.id, secs);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
    w.addEventListener('beforeunload', save);
  }

  /* ============================================================
     页面入口
     ============================================================ */
  NB.boot('articles', function () {
    var id = u.query('id');
    var a = id ? NB.data.article(id) : null;
    if (!a) {
      // 异常访问兜底：提示后跳转科技风 404
      NB.ui.toast('未找到这篇文章，正在返回安全星域…', 'warn');
      setTimeout(function () { w.location.replace('404.html?from=detail'); }, 1200);
      return;
    }

    document.title = a.title + ' · Nova Blog';
    NB.data.addView(a.id);              // 浏览计数 +1（本地增量）

    renderHero(a);
    renderContent(a);
    renderActions(a);
    renderPrevNext(a);
    renderRelated(a);
    renderCommentForm(a);
    renderComments(a);
    renderReaderSettings(a);
    initTOC();
    trackReadTime(a);

    /* 侧栏快捷按钮 */
    u.$('#qk-home').addEventListener('click', function () { NB.fx.transitionTo('index.html'); });
    u.$('#qk-list').addEventListener('click', function () { NB.fx.transitionTo('index.html#articles'); });
    u.$('#qk-share').addEventListener('click', function () { NB.ui.copy(w.location.href, '文章链接已复制'); });
  });
})(window);
