/* ============================================================
   NOVA BLOG - 工具函数库 (utils.js)
   DOM 查询 / 格式化 / 防抖节流 / 文本高亮 / 复制 / 震动 / 平滑滚动
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, CFG = NB.CFG;

  NB.u = {
    /* ---------- DOM 快捷查询 ---------- */
    $: function (sel, root) { return (root || document).querySelector(sel); },
    $$: function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); },
    /** 创建元素并批量设置属性/子节点，减少 DOM 拼接出错 */
    el: function (tag, attrs, html) {
      var e = document.createElement(tag);
      if (attrs) for (var k in attrs) {
        if (k === 'class') e.className = attrs[k];
        else if (k === 'style') e.style.cssText = attrs[k];
        else e.setAttribute(k, attrs[k]);
      }
      if (html !== undefined) e.innerHTML = html;
      return e;
    },

    /* ---------- HTML 转义：所有用户输入渲染前必须过一遍 ---------- */
    esc: function (s) {
      return String(s === undefined || s === null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    /* ---------- 数字格式化：千分位，1.2万 缩写 ---------- */
    fmtNum: function (n) {
      n = Number(n) || 0;
      if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },
    pad: function (n) { return n < 10 ? '0' + n : '' + n; },

    /* ---------- 日期格式化 ---------- */
    fmtDate: function (d, pattern) {
      var t = new Date(d);
      if (isNaN(t.getTime())) return String(d);
      var P = this.pad;
      if (!pattern) pattern = 'YYYY-MM-DD HH:mm:ss';
      return pattern
        .replace('YYYY', t.getFullYear())
        .replace('MM', P(t.getMonth() + 1))
        .replace('DD', P(t.getDate()))
        .replace('HH', P(t.getHours()))
        .replace('mm', P(t.getMinutes()))
        .replace('ss', P(t.getSeconds()));
    },
    /** 相对时间：刚刚 / N 分钟前 / N 小时前 / N 天前 / 日期 */
    timeAgo: function (d) {
      var t = new Date(d).getTime(), now = Date.now(), diff = now - t;
      if (isNaN(t)) return '';
      if (diff < 60e3) return '刚刚';
      if (diff < 3600e3) return Math.floor(diff / 60e3) + ' 分钟前';
      if (diff < 86400e3) return Math.floor(diff / 3600e3) + ' 小时前';
      if (diff < 86400e3 * 30) return Math.floor(diff / 86400e3) + ' 天前';
      return this.fmtDate(d, 'YYYY-MM-DD');
    },

    /* ---------- 异步控制 ---------- */
    debounce: function (fn, wait) {
      var timer = null;
      return function () {
        var args = arguments, ctx = this;
        clearTimeout(timer);
        timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
      };
    },
    throttle: function (fn, wait) {
      var last = 0, timer = null;
      return function () {
        var now = Date.now(), args = arguments, ctx = this, rest = wait - (now - last);
        if (rest <= 0) { last = now; fn.apply(ctx, args); }
        else if (!timer) {
          timer = setTimeout(function () { last = Date.now(); timer = null; fn.apply(ctx, args); }, rest);
        }
      };
    },

    /* ---------- 文本高亮：给关键词包 <mark class="kw"> ---------- */
    highlight: function (text, kw) {
      var t = this.esc(text);
      if (!kw) return t;
      // 转义正则特殊字符，逐段替换（不区分大小写）
      var safe = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        return t.replace(new RegExp('(' + safe.replace(/\s+/g, '|') + ')', 'gi'), '<mark class="kw">$1</mark>');
      } catch (e) { return t; }
    },

    /* ---------- 关键词匹配模式判定：精确 / 模糊 / 简拼 ---------- */
    matchText: function (text, kw) {
      if (!text) return false;
      var t = String(text).toLowerCase(), k = String(kw).toLowerCase().trim();
      if (!k) return false;
      if (t.indexOf(k) >= 0) return true;                       // 精确包含
      // 模糊：关键词按空白拆分，所有片段都要命中
      var parts = k.split(/\s+/).filter(Boolean);
      if (parts.length > 1 && parts.every(function (p) { return t.indexOf(p) >= 0; })) return true;
      // 简拼：英文字母序列匹配拼音缩写字段
      if (/^[a-zA-Z0-9]+$/.test(k) && text.abbr && String(text.abbr).toLowerCase().indexOf(k) >= 0) return true;
      return false;
    },

    /* ---------- 简拼命中判定（对 article 对象） ---------- */
    matchArticle: function (a, kw) {
      var k = String(kw).toLowerCase().trim();
      if (!k) return false;
      if (a.title.toLowerCase().indexOf(k) >= 0) return true;
      if (this.matchText(a.summary, k)) return true;
      if (this.matchText(a.author, k)) return true;
      if ((a.tags || []).some(function (t) { return t.toLowerCase().indexOf(k) >= 0; })) return true;
      if (a.category.toLowerCase().indexOf(k) >= 0) return true;
      if (a.abbr && a.abbr.toLowerCase().indexOf(k) >= 0) return true;   // 简拼匹配
      // 英文关键词也尝试全文块
      if (/^[a-zA-Z0-9]+$/.test(k) && a.content) {
        return a.content.some(function (b) {
          var s = (b.x || '') + (b.items || []).join(' ') + (b.code || '') + (b.alt || '');
          return s.toLowerCase().indexOf(k) >= 0;
        });
      }
      return false;
    },

    /* ---------- 复制文本：Clipboard API 优先，execCommand 兜底 ---------- */
    copyText: function (text, okMsg) {
      var done = function () {
        NB.ui.toast(okMsg || '已复制到剪贴板', 'success');
        NB.audio.play('click');
      };
      if (navigator.clipboard && w.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
      } else fallback(text, done);

      function fallback(t, cb) {
        var ta = NB.u.el('textarea', { style: 'position:fixed;opacity:0;left:-999px' });
        ta.value = t;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); cb(); } catch (e) { NB.ui.toast('复制失败，请手动复制', 'error'); }
        document.body.removeChild(ta);
      }
    },

    /* ---------- 微震动反馈（支持振动的设备才有感知） ---------- */
    vibrate: function (ms) {
      try { if (navigator.vibrate) navigator.vibrate(ms || 15); } catch (e) {}
    },

    /* ---------- 平滑滚动到元素 / 指定 Y ---------- */
    scrollTo: function (target, offset) {
      var y = typeof target === 'number' ? target
        : (typeof target === 'string' ? (this.$(target) || { getBoundingClientRect: function () { return { top: 0 }; } }).getBoundingClientRect().top + w.scrollY
          : target.getBoundingClientRect().top + w.scrollY);
      y = Math.max(0, y - (offset || 80));
      w.scrollTo({ top: y, behavior: 'smooth' });
    },

    /* ---------- URL 参数解析 ---------- */
    query: function (key) {
      var m = w.location.search.match(new RegExp('[?&]' + key + '=([^&]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    },
    hashParam: function (key) {
      var m = w.location.hash.match(new RegExp('[#&]' + key + '=([^&]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    },

    /** 伪随机整数 [min, max) */
    rand: function (min, max) { return min + Math.floor(Math.random() * (max - min)); },

    /** 昵称 → 渐变色索引（同一昵称颜色恒定） */
    hueOf: function (nick) {
      var h = 0;
      for (var i = 0; i < String(nick).length; i++) h = (h * 31 + String(nick).charCodeAt(i)) >>> 0;
      return h;
    },

    /** 是否移动端 */
    isMobile: function () { return w.matchMedia('(max-width: 768px)').matches || 'ontouchstart' in w; }
  };
})(window);
