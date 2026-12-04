/* ============================================================
   NOVA BLOG - 首页逻辑 (pages/home.js)
   Banner 打字机 / 数据大屏 / 榜单排序 / 标签筛选 / 分页 / 侧栏
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /* ---------- 页面状态：排序规则 / 已选标签 / 当前页 ---------- */
  var state = { sort: 'likes', tags: [], page: 1, perPage: NB.CFG.pageSize };
  var TYPE_LINES = [
    '你好，我是凌星 Nova，一名在浏览器里建造宇宙的工程师。',
    '这里记录前端技术、AI 工程化、深空科幻与数字生活的思考。',
    '所有数据都保存在你的浏览器本地，刷新关闭都不会丢失。',
    '愿你在这里找到灵感，然后把灵感写成代码。'
  ];

  NB.boot('home', function () {
    renderHero();
    renderStats();
    renderTagCloud();
    renderRankTabs();
    renderList();
    renderSidebar();
    // 统计大屏实时刷新：模拟在线数据的小幅波动（本地随机游走）
    setInterval(refreshLive, 30000);
  });

  /* ================= 头部横幅：打字机轮播 + 数据速览 ================= */
  function renderHero() {
    var tw = u.$('#hero-typewriter');
    var line = 0;
    NB.fx.typewriter(tw, TYPE_LINES[0], 88);
    setInterval(function () {
      line = (line + 1) % TYPE_LINES.length;
      NB.fx.typewriter(tw, TYPE_LINES[line], 60);
    }, 9000);

    var st = NB.data.statsSummary();
    var stats = u.$('#hero-stats');
    stats.innerHTML = [
      ['articles', '文章', st.articleCount],
      ['words', '累计阅读', st.readCount + st.visits * 7],
      ['likes', '总点赞', st.likeCount],
      ['messages', '留言互动', st.commentCount]
    ].map(function (it) {
      return '<div class="hs-item"><div class="num" id="hs-' + it[0] + '">0</div><div class="lab">' + it[1] + '</div></div>';
    }).join('');
    u.$$('#hero-stats .num').forEach(function (el, i) {
      var vals = [st.articleCount, st.readCount + st.visits * 7, st.likeCount, st.commentCount];
      NB.fx.countUp(el, vals[i], 1400);
    });
  }

  /* ================= 数据统计大屏 ================= */
  function renderStats() {
    var st = NB.data.statsSummary();
    var cells = [
      ['运行天数', st.runDays, '🛰️'],
      ['累计访问人次', st.visits, '👥'],
      ['今日访客', st.todayVisits, '📡'],
      ['文章总数', st.articleCount, '📚'],
      ['累计评论', st.commentCount, '💬'],
      ['全站点赞', st.likeCount, '❤️'],
      ['收藏总数', st.favCount, '⭐'],
      ['累计阅读', st.readCount, '🔥']
    ];
    var grid = u.$('#stats-grid');
    grid.innerHTML = cells.map(function (c, i) {
      return '<div class="stat-cell reveal"><span class="st-ico">' + c[2] + '</span>' +
        '<div class="st-num" id="st-' + i + '">0</div><div class="st-lab">' + c[0] + '</div></div>';
    }).join('');
    cells.forEach(function (c, i) { NB.fx.countUp(u.$('#st-' + i), c[1], 1100 + i * 90); });
    NB.fx.rescan();
  }
  /** 实时刷新：今日访客小幅波动 + 累计阅读微增（模拟实时在线观感） */
  function refreshLive() {
    var v = NB.data.visits();
    var cell = u.$('#st-2');
    if (cell) {
      var wave = Math.max(1, v.today + u.rand(-1, 3));
      NB.fx.countUp(cell, wave, 600);
      cell.parentElement.querySelector('.st-lab').textContent = '今日访客（实时）';
    }
    var rd = u.$('#st-7');
    if (rd && Math.random() > 0.5) {
      NB.fx.countUp(rd, NB.data.statsSummary().readCount + u.rand(1, 4), 500);
    }
  }

  /* ================= 榜单切换栏 ================= */
  function renderRankTabs() {
    u.$('#rank-tabs').addEventListener('click', function (e) {
      var tab = e.target.closest('.rank-tab');
      if (!tab) return;
      state.sort = tab.getAttribute('data-sort');
      state.page = 1;
      u.$$('.rank-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
      renderList();
      NB.audio.play('toggle');
    });
    // 默认选中第一项
    u.$$('#rank-tabs .rank-tab')[0].classList.add('active');
  }

  /* ================= 标签云：热度分层 + 多选叠加筛选 ================= */
  function renderTagCloud() {
    var stats = NB.data.tagStats();
    var cloud = u.$('#home-tag-cloud');
    // 热度分层：count≥8 lv3 / ≥5 lv2 / ≥3 lv1 / 其余 lv0（字号与饱和度递增）
    function lv(c) { return c >= 8 ? 3 : c >= 5 ? 2 : c >= 3 ? 1 : 0; }
    cloud.innerHTML = stats.map(function (s) {
      return '<a class="tc-tag lv' + lv(s.count) + '" data-tag="' + u.esc(s.tag) + '">' +
        u.esc(s.tag) + '<span class="cnt">' + s.count + '</span></a>';
    }).join('');
    cloud.addEventListener('click', function (e) {
      var tag = e.target.closest('.tc-tag');
      if (!tag) return;
      var t = tag.getAttribute('data-tag');
      var i = state.tags.indexOf(t);
      if (i >= 0) state.tags.splice(i, 1); else state.tags.push(t);
      tag.classList.toggle('active', i < 0);
      state.page = 1;
      u.$('#clear-filter').style.display = state.tags.length ? 'inline-flex' : 'none';
      renderList();
      NB.audio.play('toggle');
    });
    u.$('#clear-filter').addEventListener('click', function () {
      state.tags = [];
      u.$$('#home-tag-cloud .tc-tag').forEach(function (t) { t.classList.remove('active'); });
      this.style.display = 'none';
      state.page = 1;
      renderList();
      NB.audio.play('click');
    });
  }

  /* ================= 文章列表渲染（含置顶、分页） ================= */
  function filtered() {
    var list = NB.data.all();
    // 多标签叠加筛选：文章需包含全部已选标签（AND 语义）
    if (state.tags.length) {
      list = list.filter(function (a) {
        return state.tags.every(function (t) { return (a.tags || []).indexOf(t) >= 0; });
      });
    }
    // 排序：点赞热度 / 阅读次数 / 发布时间；置顶文章始终靠前
    var cmp;
    if (state.sort === 'likes') cmp = function (a, b) { return b.likes - a.likes; };
    else if (state.sort === 'views') cmp = function (a, b) { return b.views - a.views; };
    else cmp = function (a, b) { return b.publishTime.localeCompare(a.publishTime); };
    return list.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return cmp(a, b);
    });
  }

  function renderList() {
    var wrap = u.$('#article-list');
    var data = filtered();
    var total = data.length;
    var pages = Math.max(1, Math.ceil(total / state.perPage));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * state.perPage;
    var pageData = data.slice(start, start + state.perPage);

    // 空状态：无文章 / 无筛选结果
    if (!pageData.length) {
      wrap.innerHTML = '<div class="glass empty-state"><div class="icon">🪐</div>' +
        '<div class="title">没有找到匹配的文章</div>' +
        '<div class="desc">当前筛选条件下暂无内容，试试调整标签或清空筛选</div></div>';
      renderPagination(total, pages);
      return;
    }

    wrap.innerHTML = pageData.map(function (a, i) {
      return cardHTML(a, start + i);
    }).join('');
    bindCards(wrap);
    renderPagination(total, pages);
    NB.fx.rescan();
    wrap.querySelectorAll('.tech-card').forEach(function (el) { el.classList.add('reveal'); });
    NB.fx.rescan();
  }

  /** 文章卡片：标题/摘要/双时间/作者/分类/标签/四项数据 */
  function cardHTML(a) {
    var cmts = NB.data.commentsCount(a.id);
    var cover = '<div class="cover-inner" style="background:' + a.cover + '"></div>';
    return '<article class="tech-card article-card' + (a.pinned ? ' holo-border' : '') + '" data-id="' + a.id + '" style="cursor:pointer">' +
      '<div class="ac-top">' +
      '<div class="ac-cover">' + cover + '</div>' +
      '<div class="ac-body">' +
      '<h3 class="ac-title ellipsis-1">' + (a.pinned ? '<span class="pin-badge">📌 置顶</span>' : '') + u.esc(a.title) + '</h3>' +
      '<p class="ac-summary ellipsis-2">' + u.esc(a.summary) + '</p>' +
      '<div class="ac-meta">' +
      '<span class="m-item">👤 ' + u.esc(a.author) + '</span>' +
      '<span class="m-item badge cat-badge" style="cursor:default">' + u.esc(a.category) + '</span>' +
      '<span class="m-item">🕒 ' + u.fmtDate(a.publishTime, 'YYYY-MM-DD HH:mm') + '</span>' +
      '<span class="m-item">✏️ 更新于 ' + u.fmtDate(a.updateTime, 'MM-DD') + '</span>' +
      '<span class="m-item m-hot">👁 ' + u.fmtNum(a.views) + '</span>' +
      '<span class="m-item m-like">❤ ' + u.fmtNum(a.likes) + '</span>' +
      '<span class="m-item">💬 ' + cmts + '</span>' +
      '<span class="m-item">⭐ ' + u.fmtNum(a.favorites) + '</span>' +
      '</div></div></div></article>';
  }

  /** 卡片交互：点击整卡跳详情 + 按压反馈 */
  function bindCards(wrap) {
    wrap.addEventListener('click', function (e) {
      var card = e.target.closest('.article-card');
      if (!card) return;
      u.vibrate(12);
      NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-id'));
    });
  }

  /* ================= 分页控件（首/尾/上/下 + 页码 + 跳页） ================= */
  function renderPagination(total, pages) {
    var box = u.$('#pagination');
    if (pages <= 1) { box.innerHTML = total ? '' : ''; return; }
    var p = state.page;
    var html = '';
    html += '<button class="page-btn" data-go="1" ' + (p === 1 ? 'disabled' : '') + '>«</button>';
    html += '<button class="page-btn" data-go="' + (p - 1) + '" ' + (p === 1 ? 'disabled' : '') + '>‹ 上一页</button>';
    // 页码窗口：当前页前后各 2 页
    var win = [];
    for (var i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - p) <= 2) win.push(i);
    }
    var last = 0;
    win.forEach(function (i) {
      if (i - last > 1) html += '<span class="text-dim">…</span>';
      html += '<button class="page-btn' + (i === p ? ' active' : '') + '" data-go="' + i + '">' + i + '</button>';
      last = i;
    });
    html += '<button class="page-btn" data-go="' + (p + 1) + '" ' + (p === pages ? 'disabled' : '') + '>下一页 ›</button>';
    html += '<button class="page-btn" data-go="' + pages + '" ' + (p === pages ? 'disabled' : '') + '>»</button>';
    html += '<span class="page-jump">跳至<input type="number" id="page-jump-input" min="1" max="' + pages + '" placeholder="' + p + '" />页 / 共 ' + pages + ' 页</span>';
    box.innerHTML = html;

    box.onclick = function (e) {
      var btn = e.target.closest('.page-btn');
      if (btn && !btn.disabled) {
        state.page = parseInt(btn.getAttribute('data-go'), 10);
        renderList();
        u.scrollTo('#articles', 110);
        NB.audio.play('toggle');
        return;
      }
      if (e.target.id === 'page-jump-input') return;
      if (e.target.id === undefined && e.target.closest('.page-jump') && e.key !== 'Enter') {
        // 输入框跳页在 keydown 里处理
      }
    };
    var jump = u.$('#page-jump-input', box);
    jump.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var n = parseInt(jump.value, 10);
      if (!n || n < 1 || n > pages) { NB.ui.toast('请输入 1 ~ ' + pages + ' 之间的页码', 'warn'); return; }
      state.page = n;
      renderList();
      u.scrollTo('#articles', 110);
      NB.audio.play('submit');
    });
  }

  /* ================= 右侧辅助板块 ================= */
  function renderSidebar() {
    var p = w.NOVA_DATA.profile;

    // ① 个人信息卡片：旋转头像 + 技能栈 + 社交
    u.$('#side-profile').innerHTML =
      '<div style="text-align:center;padding:4px 0 16px">' +
      '<div class="avatar-spin" style="margin:0 auto 14px">✦</div>' +
      '<div style="font-size:1.1rem;font-weight:800;color:var(--text-title)">' + u.esc(p.name) + '</div>' +
      '<div style="font-size:.76rem;color:var(--text-dim);margin-top:4px">' + u.esc(p.role) + '</div>' +
      '<div style="font-size:.78rem;color:var(--text-sub);margin-top:10px;font-style:italic">「' + u.esc(p.motto) + '」</div>' +
      '</div>' +
      p.skills.map(function (s) {
        return '<div class="skill-row"><div class="sk-head"><span>' + u.esc(s.name) + '</span><span class="text-accent">' + s.lv + '%</span></div>' +
          '<div class="sk-bar"><div class="sk-fill" data-w="' + s.lv + '"></div></div></div>';
      }).join('') +
      '<div class="social-row" style="margin-top:16px">' +
      p.socials.map(function (so) {
        return '<a class="so-btn" href="' + so.url + '" target="_blank" rel="noopener" title="' + u.esc(so.name) + '">' + so.icon + '</a>';
      }).join('') + '</div>';
    // 技能条动画：进入视口后展开到目标宽度
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.querySelectorAll('.sk-fill').forEach(function (f) { f.style.width = f.getAttribute('data-w') + '%'; });
          io.disconnect();
        }
      });
    });
    io.observe(u.$('#side-profile'));

    // ② 实时在线访客模拟面板
    renderOnline();

    // ③ 近期热门浏览：本地阅读记录优先，无记录时回退全站热榜
    var reads = NB.data.recentReads(5);
    var hot;
    if (reads.length) {
      hot = reads.map(function (r) { return { a: r.a, n: r.info.count }; });
    } else {
      hot = NB.data.all().sort(function (a, b) { return b.views - a.views; }).slice(0, 5)
        .map(function (a) { return { a: a, n: a.views }; });
    }
    u.$('#side-hot').innerHTML = '<div class="sp-title">' + (reads.length ? '🕐 近期浏览记录' : '🔥 全站热门阅读') + '</div>' +
      '<ul class="hot-read" style="list-style:none">' +
      hot.map(function (h, i) {
        return '<li><span class="hr-rank">' + (i + 1) + '</span>' +
          '<a class="hr-title" href="detail.html?id=' + h.a.id + '">' + u.esc(h.a.title) + '</a>' +
          '<span class="hr-n">' + u.fmtNum(h.n) + (reads.length ? ' 次' : ' 览') + '</span></li>';
      }).join('') + '</ul>';

    // ④ 公告滚动跑马灯
    var notices = w.NOVA_DATA.notices || [];
    u.$('#side-notice').innerHTML = '<div class="sp-title">📢 站点公告</div>' +
      '<div class="notice-bar" style="margin-bottom:10px"><div class="notice-track">' +
      notices.concat(notices).map(function (n) { return '<span>' + n + '</span>'; }).join('') +
      '</div></div>' +
      '<div class="notice-v"><ul>' + notices.map(function (n) { return '<li>' + n.replace(/<\/?b>/g, '') + '</li>'; }).join('') + '</ul></div>';

    // ⑤ 阅读偏好推荐（访客行为记录驱动）
    var pref = NB.data.prefArticles(4);
    u.$('#side-pref').innerHTML = '<div class="sp-title">🎯 为你推荐</div>' +
      '<ul class="hot-read" style="list-style:none">' +
      pref.map(function (a) {
        return '<li><span class="hr-rank">✦</span><a class="hr-title" href="detail.html?id=' + a.id + '">' + u.esc(a.title) + '</a>' +
          '<span class="hr-n">' + u.esc(a.category) + '</span></li>';
      }).join('') + '</ul>' +
      '<p style="font-size:.68rem;color:var(--text-dim);margin-top:10px">基于你的本地浏览记录智能推送，数据仅保存在本机。</p>';
  }

  /** 在线访客模拟：访客昵称列表 + 实时人数波动 */
  function renderOnline() {
    var NAMES = ['星尘访客', '量子旅客', '代码漫游者', '深空观测员', '像素漂流者', '光帆水手', '引力旅人', '脉冲信使', '星桥建筑师', '曲率观察员'];
    var panel = u.$('#side-online');
    function paint() {
      var online = u.rand(3, 9);
      var list = NAMES.slice().sort(function () { return Math.random() - 0.5; }).slice(0, online);
      panel.innerHTML = '<div class="sp-title">🛰 实时在线 <span style="margin-left:auto;font-size:.7rem;color:#34d399">● ' + online + ' 人</span></div>' +
        '<div class="ol-row"><span class="ol-dot"></span>凌星 Nova（站长在线）</div>' +
        list.map(function (n) { return '<div class="ol-row"><span class="ol-dot" style="opacity:.55"></span>' + u.esc(n) + '</div>'; }).join('') +
        '<p style="font-size:.66rem;color:var(--text-dim);margin-top:10px">访客数据每 12 秒自动刷新（模拟）</p>';
    }
    paint();
    setInterval(paint, 12000);
  }
})(window);
