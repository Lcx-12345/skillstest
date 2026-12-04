/* ============================================================
   NOVA BLOG - 文章详情页逻辑 (pages/detail.js)
   富文本渲染 / 语法高亮 / 目录导航 / 阅读进度 / 点赞收藏分享
   评论系统 / 阅读时长统计 / 上一篇下一篇 / 关联推荐 / 图片预览
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var id = u.query('id');
  var article = id ? NB.data.article(id) : null;
  var readSeconds = 0;                 // 本次阅读累计秒数
  var cmtShown = 4;                    // 评论滚动加载：已展示条数
  var CMT_STEP = 4;

  /* ---------- 个性化阅读设置选项表（须在 boot 回调执行前就绪） ---------- */
  var RS_OPTS = {
    fs:  [[90, '小'], [100, '标准'], [112, '大'], [124, '特大']],
    lh:  [[170, '紧'], [190, '标准'], [210, '松'], [230, '很松']],
    ls:  [[0, '标准'], [1, '微宽'], [2, '宽'], [3, '很宽']],
    dim: [[0, '标准'], [12, '微暗'], [24, '较暗'], [38, '夜间']]
  };

  /* ---------- 兜底：文章不存在时跳转 404 兜底页 ---------- */
  if (!article) {
    NB.boot('article', function () {
      NB.ui.toast('未找到该文章，即将跳转…', 'warn');
      setTimeout(function () { location.replace('404.html?from=detail'); }, 1200);
    });
    return;
  }

  NB.boot('article', function () {
    document.title = article.title + ' · NOVA BLOG';
    NB.data.addView(article.id);                       // 浏览计数 +1
    renderHero();
    renderContent();
    renderActions();
    renderPrevNext();
    renderCommentForm();
    renderComments();
    renderReaderSettings();
    initTOC();
    trackReadTime();
    bindQuick();
  });

  /* ================= 文章头部 ================= */
  function renderHero() {
    var hero = u.$('#detail-hero');
    var cmts = NB.data.commentsCount(article.id);
    hero.innerHTML =
      '<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px">' +
      '<span class="badge cat-badge">' + u.esc(article.category) + '</span>' +
      (article.pinned ? '<span class="pin-badge">📌 置顶</span>' : '') +
      (NB.data.isFav(article.id) ? '<span class="badge" style="color:#fbbf24;border-color:#fbbf24">⭐ 已收藏</span>' : '') +
      '</div>' +
      '<h1 class="detail-title">' + u.esc(article.title) + '</h1>' +
      '<div class="detail-meta">' +
      '<span class="dm-item">👤 <b>' + u.esc(article.author) + '</b></span>' +
      '<span class="dm-item">🕒 发布 ' + u.fmtDate(article.publishTime) + '</span>' +
      '<span class="dm-item">✏️ 更新 ' + u.fmtDate(article.updateTime, 'MM-DD HH:mm') + '</span>' +
      '<span class="dm-item">👁 ' + u.fmtNum(article.views) + ' 阅读</span>' +
      '<span class="dm-item">❤ ' + u.fmtNum(article.likes) + ' 点赞</span>' +
      '<span class="dm-item">💬 ' + cmts + ' 评论</span>' +
      '<span class="dm-item">⭐ ' + u.fmtNum(article.favorites) + ' 收藏</span>' +
      '</div>' +
      '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">' +
      article.tags.map(function (t) { return '<a class="badge" href="tags.html?tag=' + encodeURIComponent(t) + '">🏷 ' + u.esc(t) + '</a>'; }).join('') +
      '</div>';
  }

  /* ================= 正文渲染：结构化内容块 → 富文本 ================= */
  function renderContent() {
    var box = u.$('#article-content');
    var html = '';
    var secIdx = 0;
    article.content.forEach(function (b) {
      switch (b.t) {
        case 'p':
          html += '<p>' + b.x + '</p>';   // 文章内容为站内可信数据，允许内嵌 strong/em
          break;
        case 'h2':
          secIdx++;
          html += '<h2 id="sec-' + secIdx + '">' + u.esc(b.x) + '</h2>';
          break;
        case 'h3':
          secIdx++;
          html += '<h3 id="sec-' + secIdx + '">' + u.esc(b.x) + '</h3>';
          break;
        case 'quote':
          html += '<blockquote>' + u.esc(b.x) + '</blockquote>';
          break;
        case 'ul':
          html += '<ul>' + b.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>';
          break;
        case 'ol':
          html += '<ol>' + b.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ol>';
          break;
        case 'code':
          html += codeBlock(b.lang, b.code);
          break;
        case 'img': {
          var src = w.NOVA_IMG(b.seed || 1);
          html += '<img src="' + src + '" alt="' + u.esc(b.alt || '插图') + '" data-preview="1" loading="lazy" />';
          break;
        }
      }
    });
    box.innerHTML = html;
    // 代码块一键复制
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.code-copy');
      if (btn) {
        var code = btn.closest('.code-block').querySelector('pre').textContent;
        u.copyText(code, '代码已复制到剪贴板');
      }
      // 图片点击 → 全屏预览（支持缩放拖拽）
      var img = e.target.closest('img[data-preview]');
      if (img) NB.ui.previewImage(img.src, img.alt);
    });
    // 阻止受保护图片的右键另存（权限系统在 layout 中统一处理）
  }

  /** 轻量语法高亮：注释 / 字符串 / 数字 / 关键词 四类 token */
  function hl(code, lang) {
    var hasPound = ['python', 'text', 'bash', 'shell'].indexOf(lang) >= 0;
    var KEY = /\b(const|let|var|function|return|if|else|for|while|class|new|import|export|from|async|await|interface|type|extends|implements|this|super|try|catch|finally|throw|typeof|instanceof|of|default|switch|case|break|continue|do|def|self|pub|fn|struct|impl|mut|use|lambda|None|True|False|null|undefined|true|false|registerPaint|await)\b/g;
    var master = new RegExp(
      (hasPound ? '(#[^\\n]*)' : '') +
      '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|' +
      '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|`(?:[^`\\\\]|\\\\.)*`)|' +
      '(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_$][\\w$]*\\b)', 'g');
    var out = '', last = 0, m;
    while ((m = master.exec(code)) !== null) {
      out += u.esc(code.slice(last, m.index));
      var cls = null, token = null;
      if (hasPound && m[1] != null) { cls = 'tok-com'; token = m[1]; }
      else if (m[hasPound ? 2 : 1] != null) { cls = 'tok-com'; token = m[hasPound ? 2 : 1]; }
      else if (m[hasPound ? 3 : 2] != null) { cls = 'tok-str'; token = m[hasPound ? 3 : 2]; }
      else if (m[hasPound ? 4 : 3] != null) { cls = 'tok-num'; token = m[hasPound ? 4 : 3]; }
      else { token = m[hasPound ? 5 : 4]; cls = KEY.test(token) ? 'tok-key' : null; }
      out += cls ? '<span class="' + cls + '">' + u.esc(token) + '</span>' : u.esc(token);
      last = m.index + m[0].length;
    }
    out += u.esc(code.slice(last));
    return out;
  }

  function codeBlock(lang, code) {
    return '<div class="code-block">' +
      '<div class="code-head"><span class="code-lang">' + u.esc(lang || 'code') + '</span>' +
      '<button class="code-copy">📋 复制代码</button></div>' +
      '<pre><code>' + hl(code, (lang || '').toLowerCase()) + '</code></pre></div>';
  }

  /* ================= 点赞 / 收藏 / 分享 ================= */
  function renderActions() {
    var box = u.$('#action-group');
    box.innerHTML =
      '<button class="action-btn' + (NB.data.isLiked(article.id) ? ' liked' : '') + '" id="btn-like">' +
      '<span class="act-ico">❤</span><span class="num" id="like-num">' + u.fmtNum(article.likes) + '</span><span>点赞</span></button>' +
      '<button class="action-btn' + (NB.data.isFav(article.id) ? ' faved' : '') + '" id="btn-fav">' +
      '<span class="act-ico">⭐</span><span class="num" id="fav-num">' + u.fmtNum(article.favorites) + '</span><span>收藏</span></button>' +
      '<button class="action-btn" id="btn-share"><span class="act-ico">🔗</span><span>复制链接</span></button>' +
      '<button class="action-btn" id="btn-cite"><span class="act-ico">📤</span><span>分享</span></button>';

    u.$('#btn-like').addEventListener('click', function () {
      var r = NB.data.toggleLike(article.id);
      if (r === null) { NB.ui.toast('操作太快啦，稍后再试', 'warn'); NB.audio.play('error'); return; }
      var btn = this;
      btn.classList.toggle('liked', r);
      u.$('#like-num').textContent = u.fmtNum(NB.data.article(article.id).likes);
      NB.ui.toast(r ? '感谢点赞！数据已保存到本地' : '已取消点赞', r ? 'success' : 'info');
      u.vibrate(20);
    });
    u.$('#btn-fav').addEventListener('click', function () {
      var r = NB.data.toggleFav(article.id);
      this.classList.toggle('faved', r);
      u.$('#fav-num').textContent = u.fmtNum(NB.data.article(article.id).favorites);
      NB.ui.toast(r ? '已加入收藏，可在收藏页统一管理' : '已取消收藏', r ? 'success' : 'info');
      NB.audio.play('fav');
      u.vibrate(20);
    });
    u.$('#btn-share').addEventListener('click', function () {
      u.copyText(location.href, '文章链接已复制，快去分享吧');
    });
    u.$('#btn-cite').addEventListener('click', function () {
      // 社交平台分享：复制带标题的分享文案
      u.copyText('【' + article.title + '】' + article.summary + ' #NOVA BLOG# ' + location.href, '分享文案已复制，适配社交平台');
    });
  }

  /* ================= 上一篇 / 下一篇 + 关联推荐 ================= */
  function renderPrevNext() {
    var s = NB.data.siblings(article.id);
    var box = u.$('#prev-next');
    box.innerHTML =
      '<a class="pn-card' + (s.prev ? '' : ' next') + '" href="' + (s.prev ? 'detail.html?id=' + s.prev.id : 'javascript:void(0)') + '" style="' + (s.prev ? '' : 'opacity:.45;pointer-events:none') + '">' +
      '<div class="pn-lab">← 上一篇</div>' +
      '<div class="pn-title">' + (s.prev ? u.esc(s.prev.title) : '已经是第一篇了') + '</div>' +
      '<div class="pn-desc">' + (s.prev ? u.esc(s.prev.category) + ' · ' + u.fmtDate(s.prev.publishTime, 'YYYY-MM-DD') : '') + '</div></a>' +
      '<a class="pn-card next" href="' + (s.next ? 'detail.html?id=' + s.next.id : 'javascript:void(0)') + '" style="' + (s.next ? '' : 'opacity:.45;pointer-events:none') + '">' +
      '<div class="pn-lab">下一篇 →</div>' +
      '<div class="pn-title">' + (s.next ? u.esc(s.next.title) : '已经是最后一篇了') + '</div>' +
      '<div class="pn-desc">' + (s.next ? u.esc(s.next.category) + ' · ' + u.fmtDate(s.next.publishTime, 'YYYY-MM-DD') : '') + '</div></a>';

    var rel = NB.data.related(article, 3);
    u.$('#related-panel').innerHTML = '<div class="section-title" style="margin-bottom:16px">关联推荐 <span class="en">RELATED</span></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">' +
      rel.map(function (a) {
        return '<div class="tech-card" style="padding:14px;cursor:pointer" data-id="' + a.id + '">' +
          '<div style="height:64px;border-radius:10px;background:' + a.cover + ';margin-bottom:10px"></div>' +
          '<div class="ellipsis-2" style="font-size:.86rem;font-weight:600;color:var(--text-title);line-height:1.45">' + u.esc(a.title) + '</div>' +
          '<div style="font-size:.7rem;color:var(--text-dim);margin-top:6px">👁 ' + u.fmtNum(a.views) + ' · ❤ ' + u.fmtNum(a.likes) + '</div></div>';
      }).join('') + '</div>';
    u.$('#related-panel').addEventListener('click', function (e) {
      var card = e.target.closest('[data-id]');
      if (card) NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-id'));
    });
  }

  /* ================= 评论系统 ================= */
  function renderCommentForm() {
    var box = u.$('#comment-form');
    var savedNick = NB.data.settings().nick || '';
    box.innerHTML =
      '<div style="margin-top:16px">' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
      '<input class="input-nova" id="cmt-nick" style="flex:1;min-width:160px;max-width:220px" placeholder="你的昵称（必填）" maxlength="' + NB.CFG.nickMax + '" value="' + u.esc(savedNick) + '" />' +
      '<span style="font-size:.72rem;color:var(--text-dim);align-self:center">评论字数：<b class="text-accent" id="cmt-count">0</b> / ' + NB.CFG.commentMax + '</span>' +
      '</div>' +
      '<textarea class="input-nova" id="cmt-content" maxlength="' + NB.CFG.commentMax + '" placeholder="说点什么吧…（' + NB.CFG.commentMin + '~' + NB.CFG.commentMax + ' 字，违规空白内容将被拦截）"></textarea>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:10px">' +
      '<button class="btn btn-primary" id="cmt-submit">🚀 发布评论</button></div></div>';

    var ta = u.$('#cmt-content', box);
    ta.addEventListener('input', function () {
      u.$('#cmt-count', box).textContent = ta.value.length;
      ta.classList.toggle('invalid', ta.value.trim().length > 0 && ta.value.trim().length < NB.CFG.commentMin);
    });
    u.$('#cmt-submit', box).addEventListener('click', function () {
      var nick = u.$('#cmt-nick', box).value;
      var content = ta.value;
      var r = NB.data.addComment(article.id, nick, content);
      if (!r.ok) {
        NB.ui.toast(r.msg, 'error');
        NB.audio.play('error');
        u.vibrate(40);
        return;
      }
      NB.audio.play('submit');
      NB.ui.toast('评论发布成功，已即时刷新', 'success');
      ta.value = '';
      u.$('#cmt-count', box).textContent = '0';
      cmtShown = NB.data.comments(article.id).length;   // 新评论后展示全部
      renderComments();
    });
  }

  function renderComments() {
    var list = NB.data.comments(article.id);
    var box = u.$('#comment-list');
    var emptyBox = u.$('#comment-empty');
    // 空评论：专属温馨提示
    if (!list.length) {
      box.innerHTML = '';
      emptyBox.innerHTML = '<div class="empty-state" style="padding:30px"><div class="icon">💫</div>' +
        '<div class="title">还没有评论，来抢沙发吧！</div><div class="desc">发表第一条评论，开启这段对话</div></div>';
      u.$('#comment-more').style.display = 'none';
      return;
    }
    emptyBox.innerHTML = '';
    var visible = list.slice(0, cmtShown);
    var AV_COLORS = ['linear-gradient(135deg,#38bdf8,#a78bfa)', 'linear-gradient(135deg,#34d399,#22d3ee)', 'linear-gradient(135deg,#fb923c,#f472b6)', 'linear-gradient(135deg,#a78bfa,#f472b6)'];
    box.innerHTML = visible.map(function (c, i) {
      var hue = u.hueOf(c.nick);
      return '<div class="comment-item" data-cid="' + c.id + '">' +
        '<div class="c-avatar" style="background:' + AV_COLORS[hue % AV_COLORS.length] + '">' + u.esc(c.nick.slice(0, 1).toUpperCase()) + '</div>' +
        '<div class="c-body">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="c-nick">' + u.esc(c.nick) + '</span>' +
        '<span class="c-time">#' + (i + 1) + ' 楼 · ' + u.esc(c.time) + '</span>' +
        (c.mine ? '<span class="msg-floor">我的</span>' : '') + '</div>' +
        '<div class="c-content">' + u.esc(c.content) + '</div>' +
        '<div class="c-ops">' + (c.mine ? '<button data-del="' + c.id + '">🗑 删除我的评论</button>' : '') + '</div>' +
        '</div></div>';
    }).join('');
    // 滚动加载：还有更多时监听哨兵元素
    var moreBox = u.$('#comment-more');
    var sentinel = u.$('#comment-sentinel');
    if (cmtShown < list.length) {
      moreBox.style.display = 'block';
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            io.disconnect();
            setTimeout(function () {
              cmtShown = Math.min(list.length, cmtShown + CMT_STEP);
              renderComments();
              moreBox.style.display = cmtShown < list.length ? 'block' : 'none';
            }, 350);
          }
        });
      });
      io.observe(sentinel);
    } else {
      moreBox.style.display = 'none';
      if (list.length > CMT_STEP) moreBox.outerHTML = '<div style="text-align:center;color:var(--text-dim);font-size:.74rem;padding:8px">— 已加载全部 ' + list.length + ' 条评论 —</div>';
    }
    // 删除个人评论（带确认）
    box.onclick = function (e) {
      var btn = e.target.closest('[data-del]');
      if (!btn) return;
      var cid = btn.getAttribute('data-del');
      NB.ui.confirm({ title: '删除评论', icon: '🗑', text: '删除后不可恢复，确定要删除这条评论吗？', okText: '删除' })
        .then(function (yes) {
          if (!yes) return;
          NB.data.removeComment(article.id, cid);
          cmtShown = Math.max(CMT_STEP, cmtShown - 1);
          renderComments();
          NB.ui.toast('评论已删除', 'success');
        });
    };
  }

  /* ================= 个性化阅读设置：字号/行距/字距/亮度（选项表见文件顶部 RS_OPTS） ================= */
  function renderReaderSettings() {
    var s = NB.data.settings();
    var box = u.$('#reader-settings');
    Object.keys(RS_OPTS).forEach(function (key) {
      var seg = box.querySelector('[data-rs="' + key + '"]');
      seg.innerHTML = RS_OPTS[key].map(function (o) {
        return '<button class="seg-btn' + (String(s['reader' + key.toUpperCase()]) === String(o[0]) ? ' active' : '') + '" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('');
      seg.addEventListener('click', function (e) {
        var btn = e.target.closest('.seg-btn');
        if (!btn) return;
        var v = Number(btn.getAttribute('data-v'));
        var patch = {}; patch['reader' + key.toUpperCase()] = v;
        NB.data.setSetting(patch);
        applyReader(v, key);
        renderReaderSettings();
        NB.audio.play('toggle');
      });
      applyReader(s['reader' + key.toUpperCase()], key);
    });
  }
  function applyReader(v, key) {
    var content = u.$('#article-content');
    if (!content) return;
    if (key === 'fs') content.style.setProperty('--reader-fs', (v / 100) + 'rem');
    if (key === 'lh') content.style.setProperty('--reader-lh', (v / 100));
    if (key === 'ls') content.style.setProperty('--reader-ls', v + 'px');
    if (key === 'dim') {
      // 夜间护眼：正文区域叠加暗色遮罩层
      var wrap = content.parentElement;
      wrap.style.position = wrap.style.position || 'relative';
      var old = u.$('#reader-dim', wrap);
      if (old) old.remove();
      if (v > 0) {
        var ov = u.el('div', {
          id: 'reader-dim',
          style: 'position:absolute;inset:0;pointer-events:none;background:rgba(2,6,16,' + (v / 100) + ');z-index:5;border-radius:inherit'
        });
        wrap.appendChild(ov);
      }
    }
  }

  /* ================= 目录导航 + 阅读进度 + 滚动定位 ================= */
  function initTOC() {
    var heads = u.$$('#article-content h2, #article-content h3');
    var toc = u.$('#toc-list');
    if (!heads.length) { toc.innerHTML = '<div style="font-size:.76rem;color:var(--text-dim)">本文暂无章节标题</div>'; }
    else {
      toc.innerHTML = heads.map(function (h, i) {
        var lv = h.tagName === 'H3' ? 'lv-h3' : '';
        return '<a class="toc-item ' + lv + '" href="#' + h.id + '" data-tid="' + h.id + '">' + u.esc(h.textContent) + '</a>';
      }).join('');
      // 点击目录：精准锚点跳转（考虑顶栏高度）
      toc.addEventListener('click', function (e) {
        var a = e.target.closest('.toc-item');
        if (!a) return;
        e.preventDefault();
        u.scrollTo('#' + a.getAttribute('data-tid'), 90);
        NB.audio.play('click');
      });
      // 滚动监听：高亮当前章节 + 顶部阅读进度百分比
      var headsArr = Array.prototype.slice.call(heads);
      w.addEventListener('scroll', u.throttle(function () {
        var cur = headsArr[0];
        headsArr.forEach(function (h) { if (h.getBoundingClientRect().top < 140) cur = h; });
        u.$$('.toc-item').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-tid') === (cur && cur.id)); });
        // 阅读进度：文章底部对齐时 100%
        var content = u.$('#article-content');
        var rect = content.getBoundingClientRect();
        var total = rect.height - w.innerHeight + 120;
        var done = Math.min(1, Math.max(0, (120 - rect.top) / Math.max(1, total)));
        var pct = Math.round(done * 100);
        u.$('#read-progress').textContent = pct + '%';
        NB.fx.progress(pct);   // 顶部实时进度条同步
      }, 100), { passive: true });
    }
  }

  /* ================= 阅读时长统计（单次会话累计 → 持久化） ================= */
  function trackReadTime() {
    setInterval(function () {
      readSeconds += 10;
      var t = u.$('#read-time');
      if (t) t.textContent = readSeconds;
      if (document.hidden) return;              // 后台标签页不计时
      NB.data.recordRead(article.id, 10);       // 每 10 秒持久化一次
    }, 10000);
    // 离开页面前兜底记录剩余时间
    w.addEventListener('beforeunload', function () {
      if (readSeconds > 0) NB.data.recordRead(article.id, 0);
    });
  }

  /* ================= 侧边快捷按钮 ================= */
  function bindQuick() {
    u.$('#qk-home').addEventListener('click', function () { NB.fx.transitionTo('index.html'); });
    u.$('#qk-list').addEventListener('click', function () {
      NB.fx.transitionTo('index.html#articles');
    });
    u.$('#qk-share').addEventListener('click', function () {
      u.copyText(location.href, '文章链接已复制');
    });
  }
})(window);
