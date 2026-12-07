/* ============================================================
   NOVA BLOG - 全站布局层 (core/layout.js)
   吸顶导航 / 多模式搜索 / 移动端菜单 / 页脚 / 悬浮工具栏 /
   访问埋点 / 复制与图片保存权限 / 站内链接转场拦截 / NB.boot 启动器
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /** 导航清单：active 项由 boot 传入的 key 匹配高亮 */
  var NAVS = [
    { key: 'home',    label: '首页',     icon: '🏠', href: 'index.html' },
    { key: 'articles',label: '全部文章', icon: '📰', href: 'index.html#articles' },
    { key: 'tags',    label: '标签分类', icon: '🏷️', href: 'tags.html' },
    { key: 'archive', label: '文章归档', icon: '🗂️', href: 'archive.html' },
    { key: 'collect', label: '个人收藏', icon: '⭐', href: 'collect.html' },
    { key: 'message', label: '访客留言', icon: '💬', href: 'message.html' },
    { key: 'about',   label: '关于本站', icon: '🛸', href: 'about.html' }
  ];

  /** 搜索模式定义：循环切换 */
  var MODES = [
    { id: 'auto',  name: '自动' },
    { id: 'exact', name: '精准' },
    { id: 'fuzzy', name: '模糊' },
    { id: 'abbr',  name: '简拼' }
  ];

  NB.layout = {
    activeKey: 'home',

    /* ================= 总入口 ================= */
    init: function (activeKey) {
      this.activeKey = activeKey || 'home';
      this.header();
      this.searchBox();
      this.footer();
      this.toolbar();
      this.track();
      this.permissions();
      this.interceptLinks();
    },

    /* ================= 吸顶磨砂导航 ================= */
    header: function () {
      var key = this.activeKey;
      var header = u.$('#site-header');
      if (!header) return;
      var navHtml = NAVS.map(function (n) {
        return '<a class="nav-item' + (n.key === key ? ' active' : '') + '" href="' + n.href + '">' +
          '<span class="nav-icon">' + n.icon + '</span>' + n.label + '</a>';
      }).join('');

      header.innerHTML =
        '<div class="header-inner">' +
        '  <a class="logo" href="index.html"><span class="logo-text">NOVA<span class="logo-accent">BLOG</span></span>' +
        '    <span class="logo-slogan">以光年为尺，丈量代码宇宙</span></a>' +
        '  <nav class="nav-list">' + navHtml + '</nav>' +
        '  <div class="header-right">' +
        '    <div class="search-wrap" id="search-wrap">' +
        '      <button class="search-mode" id="search-mode" title="切换检索模式">自动</button>' +
        '      <input class="search-input" id="search-input" type="text" maxlength="40" placeholder="搜索文章 / 标签 / 作者…" autocomplete="off">' +
        '      <span class="search-glyph">🔍</span>' +
        '      <div class="search-dropdown glass" id="search-drop"></div>' +
        '    </div>' +
        '    <button class="theme-quick" id="theme-quick" title="快捷切换主题">🌓</button>' +
        '    <button class="theme-quick" id="settings-quick" title="个性化设置（主题/壁纸/音效/权限）">⚙️</button>' +
        '    <button class="menu-toggle" id="menu-toggle" title="菜单">☰</button>' +
        '  </div>' +
        '</div>';

      // 滚动时切换导航栏形态：加 solid 类提升背景/阴影/虚化
      var onScroll = u.throttle(function () {
        header.classList.toggle('solid', w.scrollY > 30);
      }, 80);
      w.addEventListener('scroll', onScroll);
      onScroll();

      // 快捷主题切换
      u.$('#theme-quick').addEventListener('click', function () { NB.theme.cycle(); });
      // 个性化设置抽屉（主题/壁纸/字号/音效/权限/重置）
      u.$('#settings-quick').addEventListener('click', function () { NB.ui.openSettings(); });

      // 移动端抽屉菜单
      var toggle = u.$('#menu-toggle');
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        header.classList.toggle('nav-open');
      });
      document.addEventListener('click', function (e) {
        if (header.classList.contains('nav-open') && !e.target.closest('.nav-list') && !e.target.closest('#menu-toggle')) {
          header.classList.remove('nav-open');
        }
      });
    },

    /* ================= 多模式搜索 ================= */
    searchBox: function () {
      var wrap = u.$('#search-wrap');
      if (!wrap) return;
      var input = u.$('#search-input', wrap);
      var drop = u.$('#search-drop', wrap);
      var modeBtn = u.$('#search-mode', wrap);
      var self = this;
      var modeIdx = 0;

      // 模式切换：自动 → 精准 → 模糊 → 简拼
      modeBtn.addEventListener('click', function () {
        modeIdx = (modeIdx + 1) % MODES.length;
        modeBtn.textContent = MODES[modeIdx].name;
        input.focus();
        NB.audio.play('toggle');
      });

      // 实时联想（防抖）：展示前 6 条命中文章
      var suggest = u.debounce(function () {
        var kw = input.value.trim();
        if (!kw) { drop.classList.remove('show'); drop.innerHTML = ''; return; }
        var list = NB.data.search(kw, MODES[modeIdx].id).slice(0, 6);
        if (!list.length) {
          drop.innerHTML = '<div class="sd-empty">🛰️ 未检索到「' + u.esc(kw) + '」相关内容，换个关键词试试</div>';
        } else {
          drop.innerHTML = list.map(function (a) {
            return '<a class="sd-item" href="detail.html?id=' + a.id + '">' +
              '<span class="sd-title">' + u.highlight(a.title, kw) + '</span>' +
              '<span class="sd-meta">' + u.esc(a.category) + ' · ' + u.esc(a.tags[0] || '') + '</span></a>';
          }).join('');
        }
        drop.classList.add('show');
      }, NB.CFG.searchDebounce);

      input.addEventListener('input', suggest);
      input.addEventListener('focus', suggest);

      // Enter：打开完整结果弹窗
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { self.showResultModal(input.value.trim(), MODES[modeIdx].id); }
        if (e.key === 'Escape') { drop.classList.remove('show'); input.blur(); }
      });
      // 点击外部收起联想
      document.addEventListener('click', function (e) {
        if (!e.target.closest('#search-wrap')) drop.classList.remove('show');
      });
    },

    /** 检索结果弹窗：完整列表 + 关键词标红 + 无结果友好提示 */
    showResultModal: function (kw, mode) {
      if (!kw) { NB.ui.toast('请先输入检索关键词', 'warn'); return; }
      var list = NB.data.search(kw, mode);
      var mask = u.el('div', { class: 'modal-mask search-modal' });
      mask.innerHTML =
        '<div class="modal-box glass search-box-lg">' +
        '  <div class="modal-title">🔍 检索「' + u.esc(kw) + '」<span class="sd-count">命中 ' + list.length + ' 篇</span></div>' +
        '  <div class="search-results">' +
        (list.length
          ? list.map(function (a) {
              return '<a class="sr-item" href="detail.html?id=' + a.id + '">' +
                '<div class="sr-cover" style="background:' + a.cover + '"></div>' +
                '<div class="sr-body"><div class="sr-title">' + u.highlight(a.title, kw) + '</div>' +
                '<div class="sr-excerpt">' + u.highlight(a.excerpt.slice(0, 60), kw) + '…</div>' +
                '<div class="sr-meta">👁 ' + u.fmtNum(a.reads) + ' · ❤ ' + u.fmtNum(a.likes) + ' · ' + u.esc(a.publishTime.slice(0, 10)) + '</div></div></a>';
            }).join('')
          : '<div class="empty-state"><div class="icon">🛸</div><div class="title">深空一片寂静</div><div class="desc">没有找到与「' + u.esc(kw) + '」匹配的文章，试试更短的关键词</div></div>') +
        '  </div>' +
        '  <div class="modal-ops"><button class="btn btn-ghost" data-close>关闭</button></div>' +
        '</div>';
      document.body.appendChild(mask);
      requestAnimationFrame(function () { mask.classList.add('in'); });
      mask.addEventListener('click', function (e) {
        if (e.target === mask || e.target.closest('[data-close]') || e.target.closest('.sr-item')) {
          mask.classList.remove('in');
          setTimeout(function () { mask.remove(); }, 250);
        }
      });
      NB.audio.play('whoosh');
    },

    /* ================= 页脚（运行时效自动统计） ================= */
    footer: function () {
      var footer = u.$('#site-footer');
      if (!footer) return;
      var days = NB.data.runDays();
      var year = new Date().getFullYear(); // 年份动态获取
      footer.innerHTML =
        '<div class="footer-inner">' +
        '  <div class="footer-brand"><span class="logo-text">NOVA<span class="logo-accent">BLOG</span></span>' +
        '    <p>一座漂浮在赛博深空的个人空间站 · 由星光与代码驱动</p></div>' +
        '  <div class="footer-links">' +
        NAVS.map(function (n) { return '<a href="' + n.href + '">' + n.label + '</a>'; }).join('') +
        '  </div>' +
        '  <div class="footer-meta">🛰️ 稳定运行 <b>' + days + '</b> 天 · © ' + year + ' Nova Blog · Powered by 星尘 v3.0</div>' +
        '</div>';
    },

    /* ================= 右下角多功能悬浮工具栏 ================= */
    toolbar: function () {
      var bar = u.$('#float-toolbar');
      if (!bar) return;
      var pinnedY = 0; // 置顶记忆：记录手动钉住的滚动位置
      bar.innerHTML =
        '<button class="tool-btn" data-tool="top" title="回到顶部">🚀</button>' +
        '<button class="tool-btn" data-tool="theme" title="切换主题">🌓</button>' +
        '<button class="tool-btn" data-tool="font" title="全局字号">🔤</button>' +
        '<button class="tool-btn" data-tool="refresh" title="刷新页面">🔄</button>' +
        '<button class="tool-btn" data-tool="pin" title="一键置顶/回位">📌</button>' +
        '<button class="tool-btn" data-tool="msg" title="留言快捷入口">💬</button>';
      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('.tool-btn');
        if (!btn) return;
        var act = btn.getAttribute('data-tool');
        u.vibrate(10);
        if (act === 'top') u.scrollTo(0);
        if (act === 'theme') NB.theme.cycle();
        if (act === 'font') NB.theme.nextFont();
        if (act === 'refresh') NB.fx.transitionTo(w.location.href); // 带转场的刷新
        if (act === 'pin') {
          // 一键置顶：首次点击钉住当前位置并回顶，再次点击跳回钉住处
          if (pinnedY === 0) { pinnedY = w.scrollY || 1; u.scrollTo(0); NB.ui.toast('已置顶，再点一次回到原位', 'info'); }
          else { var y = pinnedY; pinnedY = 0; u.scrollTo(y); }
        }
        if (act === 'msg') NB.fx.transitionTo('message.html');
      });
      // 滚动超过一屏才显示工具栏（顶部时隐藏，减少遮挡）
      w.addEventListener('scroll', u.throttle(function () {
        bar.classList.toggle('show', w.scrollY > 300);
      }, 120));
    },

    /* ================= 访问埋点 ================= */
    track: function () {
      NB.data.trackVisit();
    },

    /* ================= 权限控制（复制 / 图片保存） ================= */
    permissions: function () {
      var s = NB.data.settings();
      // 文本复制权限：关闭时拦截 copy 与选区
      if (!s.allowCopy) {
        document.addEventListener('copy', function (e) { e.preventDefault(); NB.ui.toast('站长已关闭复制权限', 'warn'); });
        document.addEventListener('selectstart', function (e) {
          if (!e.target.closest('input, textarea')) e.preventDefault();
        });
      }
      // 图片保存权限：关闭时拦截右键与拖拽
      if (!s.allowImgSave) {
        document.addEventListener('contextmenu', function (e) {
          if (e.target.tagName === 'IMG') { e.preventDefault(); NB.ui.toast('站长已关闭图片保存权限', 'warn'); }
        });
        document.addEventListener('dragstart', function (e) {
          if (e.target.tagName === 'IMG') e.preventDefault();
        });
      }
    },

    /* ================= 站内链接转场拦截 ================= */
    interceptLinks: function () {
      document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]');
        if (!a) return;
        var href = a.getAttribute('href');
        // 仅拦截本站 .html 页面链接，排除锚点/外链/新窗口
        if (!href || href.indexOf('http') === 0 || href.indexOf('#') === 0 || href.indexOf('mailto') === 0 || a.target === '_blank') return;
        if (/\.html(\?.*)?$/.test(href)) {
          e.preventDefault();
          NB.fx.transitionTo(href);
        }
      });
    }
  };

  /* ============================================================
     NB.boot 页面启动器：所有页面的唯一入口
     顺序：主题 → 布局 → 全局音效 → 加载屏 → 特效 → 页面逻辑
     ============================================================ */
  NB.boot = function (activeKey, pageInit) {
    NB.theme.init();          // 应用主题/壁纸/字号偏好
    NB.layout.init(activeKey);// 导航/搜索/页脚/工具栏/埋点/权限
    NB.audio.bindGlobal();    // 全局按钮点击音
    NB.fx.loader.init();      // 全屏加载动画启动
    NB.fx.init();             // 粒子/光标/烟花/波纹/渐入/视差

    // 页面逻辑：脚本位于 body 末尾，DOM 已就绪，直接执行
    try {
      if (pageInit) pageInit();
    } catch (err) {
      // 页面级渲染异常不让特效与加载屏卡死，同时给出控制台线索
      if (w.console && console.error) console.error('[NOVA] 页面渲染异常:', err);
    }
    NB.fx.rescan(); // 扫描页面逻辑动态生成的 .reveal 元素

    // 加载屏收尾：window load 后执行，8 秒兜底防卡屏
    var done = function () { NB.fx.loader.done(); };
    if (document.readyState === 'complete') done();
    else w.addEventListener('load', done);
    setTimeout(done, 8000);
  };
})(window);
