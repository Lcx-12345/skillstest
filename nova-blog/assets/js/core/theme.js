/* ============================================================
   NOVA BLOG - 主题引擎 (core/theme.js)
   四套主题（深空暗黑/简约亮色/护眼墨绿/赛博朋克）+ 壁纸 + 全局字号
   原理：切换 html[data-theme] 属性，CSS 变量在 theme.css 中分层定义
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.theme = {
    /** 主题元信息（设置抽屉 / 工具栏渲染用） */
    THEMES: [
      { id: 'dark',  name: '深空暗黑', icon: '🌌' },
      { id: 'light', name: '简约亮色', icon: '☀️' },
      { id: 'green', name: '护眼墨绿', icon: '🌿' },
      { id: 'cyber', name: '赛博朋克', icon: '⚡' }
    ],
    /** 全局字号档位（工具栏字体按钮循环切换） */
    FONT_STEPS: [90, 100, 112, 125],

    /** 启动初始化：按本地偏好应用主题/壁纸/字号（HTML head 内联脚本已先行防闪烁，此处补齐其余项） */
    init: function () {
      var s = NB.data.settings();
      this.set(s.theme, true);          // silent=true：启动时无需过渡动画
      this.setWall(s.wallpaper);
      this.setFontSize(s.fontSize);
    },

    current: function () { return document.documentElement.getAttribute('data-theme') || 'dark'; },

    /** 切换主题：data-theme 驱动 CSS 变量整体过渡（theme.css 全局 transition） */
    set: function (id, silent) {
      var root = document.documentElement;
      if (!this.THEMES.some(function (t) { return t.id === id; })) id = 'dark';
      if (silent) { root.setAttribute('data-theme', id); }
      else {
        root.classList.add('theme-switching'); // 过渡期提升全局 transition
        root.setAttribute('data-theme', id);
        setTimeout(function () { root.classList.remove('theme-switching'); }, 500);
      }
      NB.data.setSetting({ theme: id });
    },

    /** 循环切换到下一套主题（导航栏/工具栏快捷按钮） */
    cycle: function () {
      var ids = this.THEMES.map(function (t) { return t.id; });
      var next = ids[(ids.indexOf(this.current()) + 1) % ids.length];
      this.set(next);
      var meta = this.THEMES.filter(function (t) { return t.id === next; })[0];
      NB.ui.toast('已切换主题：' + meta.icon + ' ' + meta.name, 'info');
      NB.audio.play('toggle');
      return next;
    },

    /** 应用壁纸：将渐变串写入 body 的 --wallpaper-image / --wallpaper-size 变量 */
    setWall: function (id) {
      var wall = (w.NOVA_DATA.wallpapers || []).filter(function (x) { return x.id === id; })[0];
      if (!wall) wall = (w.NOVA_DATA.wallpapers || [])[0];
      if (!wall) return;
      document.body.style.setProperty('--wallpaper-image', wall.css);
      document.body.style.setProperty('--wallpaper-size', wall.size || 'cover');
      NB.data.setSetting({ wallpaper: wall.id });
    },

    /** 全局字号：挂在 html[data-fs]，base.css 按档位缩放 rem */
    setFontSize: function (pct) {
      document.documentElement.setAttribute('data-fs', String(pct));
      NB.data.setSetting({ fontSize: pct });
    },
    /** 字号循环：90 → 100 → 112 → 125 → 90 */
    nextFont: function () {
      var cur = Number(document.documentElement.getAttribute('data-fs')) || 100;
      var i = this.FONT_STEPS.indexOf(cur); if (i === -1) i = 1;
      var next = this.FONT_STEPS[(i + 1) % this.FONT_STEPS.length];
      this.setFontSize(next);
      NB.ui.toast('全局字号 ' + next + '%', 'info');
      NB.audio.play('toggle');
    }
  };
})(window);
