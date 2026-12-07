/* ============================================================
   NOVA BLOG - 首页逻辑 (pages/home.js)
   功能：打字机横幅 / 速览统计 / 数据大屏(30s刷新) / 榜单排序 /
   标签多选筛选 / 文章卡片 / 分页 / 侧栏五板块
   数据全部来自 NB.data，任何用户输入渲染前经 u.esc 转义
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /* ---------- 页面级状态：榜单排序 / 筛选条件 / 当前页码 ---------- */
  var state = { sort: 'likes', tags: [], cat: null, page: 1 };

  /* ============================================================
     1. Hero 横幅：打字机轮播（9 秒切换一句网站简介）
     ============================================================ */
  var HERO_LINES = [
    '在这里，记录前端工程化与浏览器图形学的每一次深潜。',
    '人工智能正在重塑研发流程，我负责把浪潮翻译成代码。',
    '每一篇文字，都是一次对「写代码之外的十种能力」的练习。',
    '全站数据保存在你自己的浏览器里 —— 本地优先，数据主权归你。'
  ];
  function startHeroTypewriter() {
    var el = u.$('#hero-typewriter');
    if (!el) return;
    var i = 0;
    function play() { NB.fx.typewriter(el, HERO_LINES[i % HERO_LINES.length], 70); i++; }
    play();
    setInterval(play, 9000); // 打字机修复版会重置文本节点，不会累积
  }

  /** Hero 速览统计：运行天数 / 文章总数 / 全站点赞 / 累计访问 */
  function renderHeroStats() {
    var box = u.$('#hero-stats');
    if (!box) return;
    var s = NB.data.statsSummary();
    var items = [
      { num: s.runDays, label: '运行天数' },
      { num: s.articleCount, label: '文章总数' },
      { num: s.likeCount, label: '全站点赞' },
      { num: s.visitTotal, label: '累计访问' }
    ];
    box.innerHTML = items.map(function (it) {
      return '<div class="hs-item"><div class="hs-num">0</div><div class="hs-label">' + it.label + '</div></div>';
    }).join('');
    u.$$('.hs-num', box).forEach(function (el, i) { NB.fx.countUp(el, items[i].num, 1400); });
  }

  /* ============================================================
     2. 数据可视化大屏：8 项指标 countUp + 每 30 秒动态刷新
     ============================================================ */
  function renderStatsGrid() {
    var grid = u.$('#stats-grid');
    if (!grid) return;
    var s = NB.data.statsSummary();
    u.$$('[data-stat]', grid).forEach(function (cell) {
      NB.fx.countUp(cell, s[cell.getAttribute('data-stat')] || 0, 1300);
    });
  }

  /* ============================================================
     3. 标签云 / 分类导航：热度层级 + 多选筛选
     （渲染函数只负责 innerHTML；点击监听集中绑定一次，避免重复叠加）
     ============================================================ */
  function renderTagCloud() {
    var cloud = u.$('#tag-cloud');
    if (!cloud) return;
    var stats = NB.data.tagStats();
    var max = stats.length ? stats[0].count : 1;
    cloud.innerHTML = stats.map(function (it) {
      // 热度四级：字号与色彩饱和度随关联文章数自动调整
      var lv = it.count >= Math.max(4, max) ? 'lv3'
             : it.count >= 3 ? 'lv2'
             : it.count >= 2 ? 'lv1' : 'lv0';
      var active = state.tags.indexOf(it.tag) > -1 ? ' active' : '';
      return '<button class="tag-item ' + lv + active + '" data-tag="' + u.esc(it.tag) + '">' +
        u.esc(it.tag) + '<span class="tn">' + it.count + '</span></button>';
    }).join('');
  }

  /** 分类导航：单选切换（再点一次取消） */
  function renderCatCloud() {
    var cloud = u.$('#cat-cloud');
    if (!cloud) return;
    cloud.innerHTML = NB.data.categories().map(function (it) {
      var active = state.cat === it.category ? ' active' : '';
      return '<button class="tag-item' + active + '" data-cat="' + u.esc(it.category) + '">' +
        u.esc(it.category) + '<span class="tn">' + it.count + '</span></button>';
    }).join('');
  }

  /** 标签/分类点击监听（仅绑定一次） */
  function bindClouds() {
    var tagCloud = u.$('#tag-cloud');
    if (tagCloud) tagCloud.addEventListener('click', function (e) {
      var btn = e.target.closest('.tag-item');
      if (!btn) return;
      var tag = btn.getAttribute('data-tag');
      var i = state.tags.indexOf(tag);
      if (i > -1) state.tags.splice(i, 1); else state.tags.push(tag); // 多标签 AND 叠加
      state.page = 1;
      u.vibrate(10);
      renderTagCloud(); renderCatCloud(); renderFilterBar(); renderList();
    });
    var catCloud = u.$('#cat-cloud');
    if (catCloud) catCloud.addEventListener('click', function (e) {
      var btn = e.target.closest('.tag-item');
      if (!btn) return;
      var cat = btn.getAttribute('data-cat');
      state.cat = state.cat === cat ? null : cat;
      state.page = 1;
      u.vibrate(10);
      renderTagCloud(); renderCatCloud(); renderFilterBar(); renderList();
    });
  }

  /** 已选筛选条件条：条件 chip + 一键清空 */
  function renderFilterBar() {
    var bar = u.$('#filter-bar');
    if (!bar) return;
    var has = state.tags.length || state.cat;
    bar.style.display = has ? 'flex' : 'none';
    if (!has) { bar.innerHTML = ''; return; }
    var chips = state.cat ? '<span class="filter-chip" data-clear="cat">📂 ' + u.esc(state.cat) + ' ✕</span>' : '';
    chips += state.tags.map(function (t) {
      return '<span class="filter-chip" data-tag="' + u.esc(t) + '">🏷️ ' + u.esc(t) + ' ✕</span>';
    }).join('');
    bar.className = 'filter-bar reveal in';
    bar.innerHTML = '🔎 当前筛选：' + chips +
      '<span class="filter-clear" id="filter-clear">一键清空 ✕</span>';
    bar.onclick = function (e) {
      var chip = e.target.closest('.filter-chip');
      if (chip) {
        var t = chip.getAttribute('data-tag'), c = chip.getAttribute('data-clear');
        if (t) state.tags.splice(state.tags.indexOf(t), 1);
        if (c === 'cat') state.cat = null;
      }
      if (e.target.id === 'filter-clear') { state.tags = []; state.cat = null; }
      state.page = 1;
      renderTagCloud(); renderCatCloud(); renderFilterBar(); renderList();
    };
  }

  /* ============================================================
     4. 榜单切换：点赞热度 / 阅读次数 / 最新发布
     ============================================================ */
  function bindRankTabs() {
    var tabs = u.$('#rank-tabs');
    if (!tabs) return;
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.rank-tab');
      if (!btn) return;
      state.sort = btn.getAttribute('data-sort');
      state.page = 1;
      u.$$('.rank-tab', tabs).forEach(function (b) { b.classList.toggle('active', b === btn); });
      renderList();
    });
  }

  /* ============================================================
     5. 文章列表 + 分页
     ============================================================ */
  /** 根据当前状态计算文章清单：筛选 → 排序 → 置顶优先 */
  function currentArticles() {
    var list = NB.data.all();
    // 标签 AND 叠加筛选 + 分类单选
    if (state.tags.length) {
      list = list.filter(function (a) {
        return state.tags.every(function (t) { return a.tags.indexOf(t) > -1; });
      });
    }
    if (state.cat) list = list.filter(function (a) { return a.category === state.cat; });
    var by = {
      likes: function (a, b) { return b.likes - a.likes; },
      reads: function (a, b) { return b.reads - a.reads; },
      time:  function (a, b) { return b.publishTime.localeCompare(a.publishTime); }
    }[state.sort];
    // 按所选榜单规则排序；置顶文章仅保留高亮标识与全息边框，不干预排序
    return list.slice().sort(by);
  }

  /** 单张文章卡片：标题/摘要/时间/更新/作者/标签/阅读/点赞/评论/收藏 */
  function cardHtml(a) {
    var count = NB.data.commentsCount(a.id);
    return '<a class="article-card holo-border' + (a.pinned ? ' is-pinned' : '') + ' reveal" href="detail.html?id=' + a.id + '">' +
      (a.pinned ? '<span class="pin-badge">📌 置顶</span>' : '') +
      '<div class="ac-cover" style="background:' + a.cover + '"></div>' +
      '<div class="ac-body">' +
      '  <h3 class="ac-title">' + u.esc(a.title) + '</h3>' +
      '  <div class="ac-excerpt">' + u.esc(a.excerpt) + '</div>' +
      '  <div class="ac-tags">' +
      '    <span class="badge badge-accent">' + u.esc(a.category) + '</span>' +
      a.tags.map(function (t) { return '<span class="badge" data-card-tag="' + u.esc(t) + '" style="cursor:pointer">🏷️ ' + u.esc(t) + '</span>'; }).join('') +
      '  </div>' +
      '  <div class="ac-meta">' +
      '    <span>✍️ ' + u.esc(a.author) + '</span>' +
      '    <span>🕐 ' + a.publishTime.slice(0, 10) + '</span>' +
      '    <span>✏️ 更新 ' + a.updateTime.slice(5, 10) + '</span>' +
      '    <span class="ac-stat">👁 <b>' + u.fmtNum(a.reads) + '</b></span>' +
      '    <span class="ac-stat">❤ <b>' + u.fmtNum(a.likes) + '</b></span>' +
      '    <span class="ac-stat">💬 <b>' + count + '</b></span>' +
      '    <span class="ac-stat">⭐ <b>' + u.fmtNum(a.favs) + '</b></span>' +
      '  </div>' +
      '</div></a>';
  }

  function renderList() {
    var listBox = u.$('#article-list');
    var pagerBox = u.$('#pagination');
    if (!listBox) return;
    var all = currentArticles();
    if (!all.length) {
      // 空列表定制提示：无匹配文章
      listBox.innerHTML = '<div class="empty-state reveal in"><div class="icon">🛸</div>' +
        '<div class="title">这片星域没有文章</div>' +
        '<div class="desc">试试更换筛选条件，或点击上方「一键清空」</div></div>';
      pagerBox.innerHTML = '';
      NB.fx.rescan();
      return;
    }
    var pages = Math.ceil(all.length / NB.CFG.pageSize);
    if (state.page > pages) state.page = pages;
    var slice = all.slice((state.page - 1) * NB.CFG.pageSize, state.page * NB.CFG.pageSize);
    listBox.innerHTML = slice.map(cardHtml).join('');

    /* ---------- 分页控件：首页/尾页/窗口页码/跳页输入 ---------- */
    if (pages <= 1) { pagerBox.innerHTML = ''; NB.fx.rescan(); return; }
    var html = '<button class="page-btn" data-page="1" ' + (state.page === 1 ? 'disabled' : '') + '>« 首页</button>' +
      '<button class="page-btn" data-page="' + (state.page - 1) + '" ' + (state.page === 1 ? 'disabled' : '') + '>‹</button>';
    // 窗口页码：当前页前后各 2 页
    var from = Math.max(1, state.page - 2), to = Math.min(pages, state.page + 2);
    if (from > 1) html += '<button class="page-btn" data-page="1">1</button>' + (from > 2 ? '<span style="color:var(--text2)">…</span>' : '');
    for (var p = from; p <= to; p++) {
      html += '<button class="page-btn' + (p === state.page ? ' active' : '') + '" data-page="' + p + '">' + p + '</button>';
    }
    if (to < pages) html += (to < pages - 1 ? '<span style="color:var(--text2)">…</span>' : '') + '<button class="page-btn" data-page="' + pages + '">' + pages + '</button>';
    html += '<button class="page-btn" data-page="' + (state.page + 1) + '" ' + (state.page === pages ? 'disabled' : '') + '>›</button>' +
      '<button class="page-btn" data-page="' + pages + '" ' + (state.page === pages ? 'disabled' : '') + '>尾页 »</button>' +
      '<span class="page-jump">跳至 <input id="page-jump-input" type="number" min="1" max="' + pages + '" value="' + state.page + '"> / ' + pages +
      ' <button class="page-btn" id="page-jump-go">GO</button></span>';
    pagerBox.innerHTML = html;
    // 页码点击：切换并平滑滚动到列表顶部
    pagerBox.onclick = function (e) {
      var btn = e.target.closest('.page-btn');
      if (!btn || btn.disabled) return;
      if (btn.id === 'page-jump-go') {
        var input = u.$('#page-jump-input');
        var n = Math.min(pages, Math.max(1, Number(input.value) || 1));
        state.page = n;
      } else {
        state.page = Number(btn.getAttribute('data-page'));
      }
      renderList();
      u.scrollTo(u.$('#articles'), 80); // 附带平滑滚动动画
    };

    // 卡片内标签徽章：点击直接套用标签筛选
    listBox.onclick = function (e) {
      var tagChip = e.target.closest('[data-card-tag]');
      if (!tagChip) return;
      e.preventDefault(); // 不跳详情，改为筛选
      var t = tagChip.getAttribute('data-card-tag');
      if (state.tags.indexOf(t) === -1) state.tags.push(t);
      state.page = 1;
      renderTagCloud(); renderCatCloud(); renderFilterBar(); renderList();
      u.scrollTo(u.$('#articles'), 80);
    };
    NB.fx.rescan();
  }

  /* ============================================================
     6. 侧栏板块
     ============================================================ */
  /** 个人信息卡：旋转头像 / 身份 / 技能条 / 社交图标 */
  function renderProfile() {
    var box = u.$('#side-profile');
    if (!box) return;
    var p = w.NOVA_DATA.profile;
    box.innerHTML =
      '<div class="profile-top">' +
      '  <span class="avatar-spin"><img src="' + w.NOVA_IMG('nova-avatar') + '" alt="Nova 头像"></span>' +
      '  <div><div class="profile-name">' + u.esc(p.name) + '</div><div class="profile-title">' + u.esc(p.title) + '</div></div>' +
      '</div>' +
      '<p class="profile-sign">' + u.esc(p.sign) + '</p>' +
      p.skills.map(function (sk) {
        return '<div class="skill-row reveal"><div class="skill-name"><span>' + u.esc(sk.name) + '</span><span>' + sk.pct + '%</span></div>' +
          '<div class="skill-bar"><i style="--pct:' + sk.pct + '%"></i></div></div>';
      }).join('') +
      '<div class="social-row">' +
      p.socials.map(function (s2) {
        return '<a class="social-dot" href="' + u.esc(s2.url) + '" target="_blank" rel="noopener" title="' + u.esc(s2.name) + '">' + s2.icon + '</a>';
      }).join('') +
      '</div>';
  }

  /** 实时在线访客模拟面板：数字 12 秒波动一次 */
  function renderOnline() {
    var box = u.$('#side-online');
    if (!box) return;
    var visits = NB.data.visits();
    var bots = ['🛰️ 深空中继站', '🪐 火星观测点', '🔭 地月轨道站', '👾 半人马驿站', '🌐 近地节点'];
    function draw() {
      var online = u.rand(3, 18); // 模拟在线人数波动
      box.innerHTML = '<h3 class="side-title">⚡ 实时在线</h3>' +
        '<div style="font-size:30px;font-weight:800;color:var(--accent);text-shadow:0 0 16px rgba(34,211,238,.45)">' + online +
        '<span style="font-size:13px;color:var(--text2);font-weight:400;margin-left:6px">位访客在线</span></div>' +
        '<div style="margin-top:8px;font-size:12px;color:var(--text2)">今日累计 <b style="color:var(--accent2)">' + visits.today + '</b> 人次 · 累计 <b style="color:var(--accent2)">' + visits.total + '</b> 人次</div>' +
        '<div class="online-list" style="margin-top:10px">' +
        bots.map(function (b) { return '<div class="online-item"><i></i>' + b + '</div>'; }).join('') +
        '</div>';
    }
    draw();
    setInterval(draw, 12000);
  }

  /** 近期热门浏览记录：优先展示真实足迹，无足迹回退全站热读 */
  function renderHotReads() {
    var box = u.$('#side-hot');
    if (!box) return;
    var recents = NB.data.recentReads(5);
    var items, title;
    if (recents.length) {
      title = '🔥 近期浏览足迹';
      items = recents.map(function (r, i) {
        return '<div class="hot-item" data-goto="' + r.a.id + '"><span class="hot-idx">' + (i + 1) + '</span>' +
          '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + u.esc(r.a.title) + '</span></div>';
      }).join('');
    } else {
      title = '🔥 全站热读榜';
      items = NB.data.all().sort(function (a, b) { return b.reads - a.reads; }).slice(0, 5).map(function (a, i) {
        return '<div class="hot-item" data-goto="' + a.id + '"><span class="hot-idx">' + (i + 1) + '</span>' +
          '<span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + u.esc(a.title) + '</span></div>';
      }).join('');
    }
    box.innerHTML = '<h3 class="side-title">' + title + '</h3>' + items;
    box.onclick = function (e) {
      var it = e.target.closest('[data-goto]');
      if (it) NB.fx.transitionTo('detail.html?id=' + it.getAttribute('data-goto'));
    };
  }

  /** 网站公告跑马灯：内容复制两份实现无缝纵向滚动 */
  function renderNotices() {
    var box = u.$('#side-notice');
    if (!box) return;
    var notices = w.NOVA_DATA.notices || [];
    var items = notices.concat(notices).map(function (n) {
      return '<div class="notice-item"><span>' + u.esc(n) + '</span></div>';
    }).join('');
    box.innerHTML = '<h3 class="side-title">📢 站点公告</h3>' +
      '<div class="notice-viewport"><div class="notice-track">' + items + '</div></div>';
  }

  /** 偏好推荐：根据浏览行为智能推送（无行为时回退随机佳作） */
  function renderPref() {
    var box = u.$('#side-pref');
    if (!box) return;
    var prefs = NB.data.prefArticles(3);
    if (!prefs.length) prefs = NB.data.all().sort(function (a, b) { return b.likes - a.likes; }).slice(0, 3);
    box.innerHTML = '<h3 class="side-title">🎯 猜你想读</h3>' + prefs.map(function (a) {
      return '<div class="hot-item" data-goto="' + a.id + '"><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
        u.esc(a.title) + '</span><span style="flex:none;font-size:11px">❤' + u.fmtNum(a.likes) + '</span></div>';
    }).join('');
    box.onclick = function (e) {
      var it = e.target.closest('[data-goto]');
      if (it) NB.fx.transitionTo('detail.html?id=' + it.getAttribute('data-goto'));
    };
  }

  /* ============================================================
     页面入口：NB.boot 统一启动
     ============================================================ */
  NB.boot('home', function () {
    startHeroTypewriter();
    renderHeroStats();
    renderStatsGrid();
    setInterval(renderStatsGrid, 30000);   // 数据大屏 30 秒动态刷新
    renderTagCloud();
    renderCatCloud();
    bindClouds();
    renderFilterBar();
    bindRankTabs();
    renderList();
    renderProfile();
    renderOnline();
    renderHotReads();
    renderNotices();
    renderPref();

    // Hero CTA：开始阅读滚动到榜单 / 了解本站转场跳转
    var goList = u.$('#hero-go-articles');
    if (goList) goList.addEventListener('click', function () { u.scrollTo(u.$('#articles'), 80); });
    var goAbout = u.$('#hero-go-about');
    if (goAbout) goAbout.addEventListener('click', function () { NB.fx.transitionTo('about.html'); });
  });
})(window);
