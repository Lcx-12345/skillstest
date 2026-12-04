/* ============================================================
   NOVA BLOG - 公共布局 (layout.js)
   固定导航栏（滚动变色）/ 搜索系统 / 页脚 / 悬浮工具栏
   文本与图片权限控制 / 访问统计埋点
   各页面 HTML 只需调用 NB.layout.init({ active: 'home' })
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u, CFG = NB.CFG;

  var NAVS = [
    { key: 'home',    text: '首页',     href: 'index.html' },
    { key: 'article', text: '全部文章', href: 'index.html#articles' },
    { key: 'tags',    text: '标签分类', href: 'tags.html' },
    { key: 'archive', text: '文章归档', href: 'archive.html' },
    { key: 'collect', text: '个人收藏', href: 'collect.html' },
    { key: 'message', text: '访客留言', href: 'message.html' },
    { key: 'about',   text: '关于本站', href: 'about.html' }
  ];

  NB.layout = {
    /* ================= 初始化入口 ================= */
    init: function (opts) {
      opts = opts || {};
      this.header(opts.active);
      this.footer();
      this.toolbar();
      this.track();
      this.permissions();
      // 滚动时导航栏切换形态：透明 ↔ 磨砂 + 阴影
      var header = u.$('#site-header');
      w.addEventListener('scroll', u.throttle(function () {
        var on = w.scrollY > 30;
        header.classList.toggle('solid-mode', on);
        header.classList.toggle('transparent-mode', !on);
        var topBtn = u.$('#tool-top');
        if (topBtn) topBtn.classList.toggle('hidden-mode', w.scrollY < 420);
      }, 80), { passive: true });
    },

    /* ================= 头部导航 ================= */
    header: function (active) {
      var h = u.el('header', { id: 'site-header', class: 'transparent-mode' });
      var inner = u.el('div', { class: 'header-inner' });
      // LOGO：流光艺术字 + 标语
      inner.innerHTML =
        '<a class="logo-nova" href="index.html">' +
        '<span class="logo-main">NOVA</span><span class="logo-tag">' + CFG.tagline + '</span></a>';
      // 中间菜单
      var menu = u.el('nav', { class: 'nav-menu' });
      NAVS.forEach(function (n) {
        var a = u.el('a', { class: 'nav-item' + (n.key === active ? ' active' : ''), href: n.href }, n.text);
        // 悬浮光影蔓延：记录鼠标相对位置给径向光斑
        a.addEventListener('pointermove', function (e) {
          var r = a.getBoundingClientRect();
          a.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        }, { passive: true });
        menu.appendChild(a);
      });
      inner.appendChild(menu);
      // 右侧：搜索框 + 主题图标 + 设置图标 + 移动端菜单按钮
      var ops = u.el('div', { class: 'header-ops' });
      ops.appendChild(this.searchBox());
      ops.appendChild(this.iconBtn('🌓', '切换主题', function () { NB.theme.cycle(); }));
      ops.appendChild(this.iconBtn('⚙️', '控制中枢', function () { NB.ui.openSettings(); }));
      var mBtn = u.el('span', { class: 'icon-btn', id: 'mobile-menu-btn', title: '菜单' }, '☰');
      mBtn.addEventListener('click', function () {
        var nav = u.$('#mobile-nav');
        nav.classList.toggle('on');
        NB.audio.play('toggle');
      });
      ops.appendChild(mBtn);
      inner.appendChild(ops);
      h.appendChild(inner);
      // 移动端抽屉导航
      var mNav = u.el('nav', { class: 'mobile-nav', id: 'mobile-nav' });
      NAVS.forEach(function (n) {
        mNav.appendChild(u.el('a', { class: n.key === active ? 'active' : '', href: n.href }, n.text));
      });
      document.body.appendChild(h);
      document.body.appendChild(mNav);
    },
    iconBtn: function (icon, title, fn) {
      var b = u.el('span', { class: 'icon-btn' + (title === '切换主题' ? ' hide-xs' : ''), title: title }, icon);
      b.addEventListener('click', fn);
      return b;
    },

    /* ================= 搜索系统 ================= */
    searchBox: function () {
      var box = u.el('div', { class: 'search-box' });
      box.innerHTML =
        '<span class="search-icon">🔍</span>' +
        '<input class="search-input" type="text" placeholder="搜索文章 / 标签 / 作者" autocomplete="off" />' +
        '<span class="search-clear" title="清空">✕</span>' +
        '<div class="search-dropdown">' +
        '<div class="sd-head"><span class="sd-mode">' +
        ['auto', 'exact', 'fuzzy', 'abbr'].map(function (m) {
          var names = { auto: '智能', exact: '精准', fuzzy: '模糊', abbr: '简拼' };
          return '<span class="mode-tag' + (m === 'auto' ? ' active' : '') + '" data-mode="' + m + '">' + names[m] + '</span>';
        }).join('') +
        '</span><span class="sd-count">0 篇匹配</span></div>' +
        '<div class="sd-list"></div></div>';
      var input = u.$('.search-input', box);
      var clear = u.$('.search-clear', box);
      var dd = u.$('.search-dropdown', box);
      var list = u.$('.sd-list', box);
      var count = u.$('.sd-count', box);
      var mode = 'auto';
      var MODE_NAMES = { auto: '智能', exact: '精准', fuzzy: '模糊', abbr: '简拼' };

      // 联想检索（防抖 + 高亮标红）
      var doSearch = u.debounce(function () {
        var kw = input.value.trim();
        clear.classList.toggle('show', !!kw);
        if (!kw) { dd.classList.remove('show'); return; }
        var res = NB.data.search(kw, mode);
        count.textContent = res.length + ' 篇匹配';
        if (!res.length) {
          list.innerHTML = '<div class="sd-empty"><div class="big">🌌</div>未找到与「' + u.esc(kw) + '」相关的内容<br><span style="font-size:.72rem">试试切换检索模式，或换个关键词</span></div>';
        } else {
          list.innerHTML = res.slice(0, 6).map(function (a) {
            return '<div class="sd-item" data-id="' + a.id + '">' +
              '<div class="sd-title">' + u.highlight(a.title, kw) + '</div>' +
              '<div class="sd-meta"><span>📂 ' + u.esc(a.category) + '</span><span>👤 ' + u.esc(a.author) + '</span><span>👁 ' + u.fmtNum(a.views) + '</span></div></div>';
          }).join('') +
            (res.length > 6 ? '<div class="sd-item sd-more" data-more="1" style="text-align:center;color:var(--accent);font-size:.8rem">↓ 查看全部 ' + res.length + ' 条结果</div>' : '');
        }
        dd.classList.add('show');
        NB.fx.progress(30);
        setTimeout(function () { NB.fx.progress(100); }, 260);
      }, CFG.searchDebounce);

      input.addEventListener('input', doSearch);
      input.addEventListener('focus', function () {
        input.classList.add('expanded');
        if (input.value.trim()) doSearch();
      });
      clear.addEventListener('click', function () { input.value = ''; doSearch(); input.focus(); });
      // 回车：弹出完整结果窗
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && input.value.trim()) { showResultModal(input.value.trim(), mode); dd.classList.remove('show'); }
        if (e.key === 'Escape') dd.classList.remove('show');
      });
      // 模式切换
      u.$('.sd-head', box).addEventListener('click', function (e) {
        var tag = e.target.closest('.mode-tag');
        if (!tag) return;
        mode = tag.getAttribute('data-mode');
        u.$$('.mode-tag', box).forEach(function (t) { t.classList.toggle('active', t === tag); });
        doSearch();
        NB.audio.play('toggle');
      });
      // 点击结果项跳转 / 查看全部
      dd.addEventListener('click', function (e) {
        var more = e.target.closest('.sd-more');
        if (more) { showResultModal(input.value.trim(), mode); dd.classList.remove('show'); return; }
        var item = e.target.closest('.sd-item');
        if (item) { dd.classList.remove('show'); NB.fx.transitionTo('detail.html?id=' + item.getAttribute('data-id')); }
      });
      // 点击空白处收起
      document.addEventListener('click', function (e) {
        if (!box.contains(e.target)) dd.classList.remove('show');
      });
      return box;
    },

    /* ================= 页脚 ================= */
    footer: function () {
      var f = u.el('footer', { class: 'site-footer' });
      var year = new Date().getFullYear();
      f.innerHTML =
        '<div class="container-nova">' +
        '<p style="margin-bottom:6px">NOVA BLOG · ' + CFG.tagline + ' · ' + CFG.sign + '</p>' +
        '<p style="margin-bottom:6px">本站已稳定运行 <b class="text-accent" id="ft-days">-</b> 天 · 建站于 2022 · 当前年份 <b class="text-accent" id="ft-year">' + year + '</b>（自动更新）</p>' +
        '<p>用 <span class="heart">♥</span> 与 HTML5 / CSS3 / Tailwind / 原生 JS 打造 · 数据保存在你的浏览器本地 · <a href="about.html">关于本站</a></p>' +
        '</div>';
      document.body.appendChild(f);
      // 运行天数实时填充
      var days = u.$('#ft-days', f);
      if (days) days.textContent = NB.data.runDays();
    },

    /* ================= 右下角多功能悬浮工具栏 ================= */
    toolbar: function () {
      var bar = u.el('div', { class: 'float-toolbar', id: 'float-toolbar' });
      var btns = [
        { id: 'tool-top', icon: '🚀', tip: '回到顶部', fn: function () { u.scrollTo(0, 0); NB.audio.play('whoosh'); } },
        { icon: '🌓', tip: '主题切换', fn: function () { NB.theme.cycle(); } },
        { icon: '🔤', tip: '字体调节', fn: function () { NB.ui.openSettings(); } },
        { icon: '🔄', tip: '页面刷新', fn: function () { NB.fx.progress(40); location.reload(); } },
        { icon: '📌', tip: '一键置顶', fn: function () { w.scrollTo({ top: 0, behavior: 'auto' }); NB.audio.play('toggle'); } },
        { icon: '💬', tip: '留言快捷入口', fn: function () { NB.fx.transitionTo('message.html'); } }
      ];
      btns.forEach(function (b) {
        var el = u.el('span', { class: 'tool-btn', id: b.id || '' }, b.icon + '<span class="tool-tip">' + b.tip + '</span>');
        el.addEventListener('click', b.fn);
        bar.appendChild(el);
      });
      document.body.appendChild(bar);
      // 延迟滑入
      setTimeout(function () { bar.classList.add('ready'); }, 900);
      w.addEventListener('scroll', u.throttle(function () {
        var top = u.$('#tool-top', bar);
        if (top) top.classList.toggle('hidden-mode', w.scrollY < 420);
      }, 100), { passive: true });
    },

    /* ================= 访问统计埋点（每页面一次） ================= */
    track: function () { NB.data.trackVisit(); },

    /* ================= 文本 / 图片权限控制 ================= */
    permissions: function () {
      var s = NB.data.settings();
      // 关闭复制：拦截 copy/cut 事件与选择，输入框除外
      document.addEventListener('copy', function (e) {
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (!NB.data.settings().allowCopy) {
          e.preventDefault();
          NB.ui.toast('站点已关闭文本复制权限', 'warn');
        }
      });
      document.addEventListener('selectstart', function (e) {
        var tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (!NB.data.settings().allowCopy) e.preventDefault();
      });
      // 关闭图片保存：屏蔽右键另存与拖拽
      document.addEventListener('contextmenu', function (e) {
        if (e.target.tagName === 'IMG' && !NB.data.settings().allowImgSave) {
          e.preventDefault();
          NB.ui.toast('站点已关闭图片保存权限', 'warn');
        }
      });
      document.addEventListener('dragstart', function (e) {
        if (e.target.tagName === 'IMG' && !NB.data.settings().allowImgSave) e.preventDefault();
      });
    }
  };

  /* ================= 页面统一启动器 =================
     各页面调用 NB.boot('home', function(){ ...页面渲染... })
     依次完成：主题/壁纸预载 → 公共布局 → 特效 → 加载动画 → 页面渲染 */
  NB.boot = function (active, pageInit) {
    NB.theme.init();                                  // 应用主题 + 壁纸 + 字号
    NB.layout.init({ active: active });               // 导航/页脚/工具栏/埋点/权限
    NB.fx.loader.init();                              // 全屏加载动画 + 顶部进度条
    NB.fx.init();                                     // 全局特效引擎
    if (document.readyState === 'complete') NB.fx.loader.done();
    else w.addEventListener('load', function () { NB.fx.loader.done(); });
    // 兜底：8 秒后无论 load 是否触发都关闭加载层，防止极端情况下白屏
    setTimeout(function () { NB.fx.loader.done(); }, 8000);
    try { pageInit && pageInit(); }
    catch (e) { console.error('[NOVA] 页面渲染异常：', e); NB.ui.toast('页面渲染出现异常：' + e.message, 'error'); }
  };

  /* ================= 完整搜索结果弹窗 ================= */
  function showResultModal(kw, mode) {
    var MODE_NAMES = { auto: '智能匹配', exact: '精准匹配', fuzzy: '模糊匹配', abbr: '简拼匹配' };
    var res = NB.data.search(kw, mode);
    var mask = u.el('div', { class: 'modal-mask' });
    var panel = u.el('div', { class: 'modal-panel', style: 'width:min(94vw,640px)' });
    var MODES = ['auto', 'exact', 'fuzzy', 'abbr'];
    var html =
      '<h3>🔍 检索「' + u.esc(kw) + '」· ' + (MODE_NAMES[mode] || '') + '</h3>' +
      '<div class="sd-mode" style="margin-bottom:14px">' +
      MODES.map(function (m) {
        return '<span class="mode-tag' + (m === mode ? ' active' : '') + '" data-mode="' + m + '">' + { auto: '智能', exact: '精准', fuzzy: '模糊', abbr: '简拼' }[m] + '</span>';
      }).join('') + '</div>';
    if (!res.length) {
      html += '<div class="empty-state"><div class="icon">🛸</div><div class="title">没有检索到相关文章</div><div class="desc">换一个关键词，或切换上方检索模式再试试</div></div>';
    } else {
      html += res.map(function (a) {
        return '<div class="sd-item" data-id="' + a.id + '">' +
          '<div class="sd-title">' + u.highlight(a.title, kw) + '</div>' +
          '<div class="sd-summary ellipsis-2" style="font-size:.76rem;color:var(--text-dim);margin-top:4px">' + u.highlight(a.summary, kw) + '</div>' +
          '<div class="sd-meta" style="margin-top:6px"><span>📂 ' + u.esc(a.category) + '</span><span>🏷 ' + a.tags.map(function (t) { return u.esc(t); }).join(' / ') + '</span><span>👁 ' + u.fmtNum(a.views) + '</span><span>❤ ' + u.fmtNum(a.likes) + '</span></div></div>';
      }).join('');
    }
    panel.innerHTML = html;
    mask.appendChild(panel);
    document.body.appendChild(mask);
    requestAnimationFrame(function () { mask.classList.add('on'); });
    // 模式切换重查
    panel.addEventListener('click', function (e) {
      var tag = e.target.closest('.mode-tag');
      if (tag) {
        mode = tag.getAttribute('data-mode');
        mask.remove();
        NB.audio.play('toggle');
        showResultModal(kw, mode);
        return;
      }
      var item = e.target.closest('.sd-item');
      if (item) NB.fx.transitionTo('detail.html?id=' + item.getAttribute('data-id'));
      if (e.target === mask) mask.remove();
    });
  }
})(window);
