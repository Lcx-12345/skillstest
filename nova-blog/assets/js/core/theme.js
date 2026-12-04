/* ============================================================
   NOVA BLOG - 主题系统 (theme.js)
   四套主题一键切换 + 壁纸应用，偏好自动持久化
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB;

  var THEMES = [
    { id: 'dark',  name: '深空暗黑', icon: '🌌' },
    { id: 'light', name: '简约亮色', icon: '☀️' },
    { id: 'green', name: '护眼墨绿', icon: '🌿' },
    { id: 'cyber', name: '赛博朋克', icon: '🌃' }
  ];

  var WALLS = (w.NOVA_DATA && w.NOVA_DATA.wallpapers) || [
    { id: 'none', name: '星空默认', css: 'none' }
  ];

  NB.theme = {
    list: function () { return THEMES; },
    current: function () { return (NB.data ? NB.data.settings().theme : 'dark'); },

    /** 初始化：在页面渲染前尽早应用，避免主题闪烁 */
    init: function () {
      var s = NB.data ? NB.data.settings() : { theme: 'dark' };
      this.set(s.theme, true);
      this.setWall(s.wallpaper);
      this.setFontSize(s.fontSize);
    },
    /** 切换主题：写 html[data-theme] 并持久化 */
    set: function (id, silent) {
      var exist = THEMES.some(function (t) { return t.id === id; });
      if (!exist) id = 'dark';
      document.documentElement.setAttribute('data-theme', id);
      if (!silent) NB.data.setSetting({ theme: id });
      // 同步浏览器地址栏主题色（移动端观感）
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        var colors = { dark: '#05070f', light: '#eef4fb', green: '#0c1a12', cyber: '#0d0518' };
        meta.setAttribute('content', colors[id] || '#05070f');
      }
    },
    /** 循环切换到下一套主题（工具栏按钮使用） */
    cycle: function () {
      var order = THEMES.map(function (t) { return t.id; });
      var cur = this.current();
      var next = order[(order.indexOf(cur) + 1) % order.length];
      this.set(next);
      var t = THEMES.filter(function (x) { return x.id === next; })[0];
      NB.ui.toast('已切换主题：' + t.icon + ' ' + t.name, 'success');
      NB.audio.play('toggle');
      return next;
    },
    /** 应用壁纸：写入 body 的 CSS 变量，body::before 渲染 */
    setWall: function (id, silent) {
      var wItem = WALLS.filter(function (x) { return x.id === id; })[0] || WALLS[0];
      var b = document.body;
      if (wItem.css === 'none') {
        b.style.removeProperty('--wallpaper-image');
        b.style.removeProperty('--wallpaper-size');
      } else {
        b.style.setProperty('--wallpaper-image', wItem.css);
        b.style.setProperty('--wallpaper-size', wItem.size || 'auto');
      }
      if (!silent) NB.data.setSetting({ wallpaper: wItem.id });
    },
    /** 全站字号档位 */
    setFontSize: function (fs, silent) {
      if (['small', 'normal', 'large'].indexOf(fs) < 0) fs = 'normal';
      document.documentElement.setAttribute('data-fs', fs);
      if (!silent) NB.data.setSetting({ fontSize: fs });
    },
    nextFont: function () {
      var order = ['small', 'normal', 'large'];
      var cur = (NB.data ? NB.data.settings().fontSize : 'normal');
      var next = order[(order.indexOf(cur) + 1) % order.length];
      this.setFontSize(next);
      var map = { small: '小字号', normal: '标准字号', large: '大字号' };
      NB.ui.toast('字体已调整为：' + map[next], 'success');
      NB.audio.play('toggle');
    }
  };
})(window);
