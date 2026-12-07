/* ============================================================
   NOVA BLOG - 通用工具库 (core/utils.js)
   DOM 查询 / 转义 / 格式化 / 异步控制 / 搜索匹配 / 剪贴板 等纯函数集
   全部挂载在 NB.u 命名空间下
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB;

  var u = {
    /* ================= DOM 快捷操作 ================= */
    /** $("#id") 单元素查询 */
    $: function (sel, root) { return (root || document).querySelector(sel); },
    /** $$(".cls") 多元素查询，返回真数组 */
    $$: function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); },
    /** 创建元素：u.el('span', {class:'x', text:'hi'}) */
    el: function (tag, attrs) {
      var node = document.createElement(tag);
      attrs = attrs || {};
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
      return node;
    },

    /* ================= 字符串安全 ================= */
    /** HTML 转义：用户输入（昵称/评论/留言）渲染前必须经过本函数，防 XSS */
    esc: function (s) {
      return String(s === undefined || s === null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    /* ================= 格式化 ================= */
    pad: function (n) { return (n < 10 ? '0' : '') + n; },
    /** 数字缩写：12345 -> 1.2万；987 -> 987 */
    fmtNum: function (n) {
      n = Number(n) || 0;
      if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
      return String(n);
    },
    /** 日期格式化：fmtDate(ts, 'YYYY-MM-DD HH:mm')；非法输入原样返回 */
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
      if (diff < 30 * 86400e3) return Math.floor(diff / 86400e3) + ' 天前';
      return this.fmtDate(d, 'YYYY-MM-DD');
    },

    /* ================= 异步控制 ================= */
    /** 防抖：搜索输入联想等场景 */
    debounce: function (fn, wait) {
      var timer = null;
      return function () {
        var args = arguments, ctx = this;
        clearTimeout(timer);
        timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
      };
    },
    /** 节流：滚动/鼠标移动等高频事件 */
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

    /* ================= 搜索匹配 ================= */
    /** 关键词标红：把命中文本包上 <mark class="kw">，先转义再高亮防 XSS */
    highlight: function (text, kw) {
      var safe = this.esc(text);
      if (!kw) return safe;
      var k = this.esc(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // 转义正则元字符
      try { return safe.replace(new RegExp('(' + k + ')', 'gi'), '<mark class="kw">$1</mark>'); }
      catch (e) { return safe; }
    },
    /** 模糊匹配：子串命中即算（不区分大小写） */
    matchText: function (text, kw) {
      return String(text || '').toLowerCase().indexOf(String(kw).toLowerCase()) > -1;
    },
    /** 文章复合匹配：标题 / 摘要 / 标签 / 作者 / 简拼 任一命中 */
    matchArticle: function (a, kw) {
      var self = this;
      if (self.matchText(a.title, kw)) return true;
      if (self.matchText(a.excerpt, kw)) return true;
      if (self.matchText(a.author, kw)) return true;
      if (self.matchText(a.category, kw)) return true;
      if ((a.tags || []).some(function (t) { return self.matchText(t, kw); })) return true;
      if (a.abbr && self.matchText(a.abbr, kw)) return true; // 简拼：如 "wlas" 匹配 "WebAssembly入门实践"
      return false;
    },

    /* ================= 设备能力 ================= */
    /** 复制文本到剪贴板：优先 clipboard API，file:// 下降级 execCommand */
    copyText: function (text) {
      if (w.navigator.clipboard && w.isSecureContext) {
        return w.navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
      }
      return Promise.resolve(legacyCopy(text));
      /* execCommand 兜底：创建临时 textarea 选中后复制 */
      function legacyCopy(t) {
        var ta = document.createElement('textarea');
        ta.value = t;
        ta.style.cssText = 'position:fixed;opacity:0;left:-999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { /* 忽略 */ }
        document.body.removeChild(ta);
        return ok;
      }
    },
    /** 微震动反馈：支持振动 API 的移动端触发 10ms 震感 */
    vibrate: function (ms) {
      try { if (w.navigator.vibrate) w.navigator.vibrate(ms || 10); } catch (e) { /* 忽略 */ }
    },
    /** 平滑滚动到目标位置，offset 用于扣除吸顶导航高度 */
    scrollTo: function (target, offset) {
      var y = typeof target === 'number' ? target : (target.getBoundingClientRect().top + w.scrollY - (offset || 0));
      w.scrollTo({ top: y, behavior: 'smooth' });
    },

    /* ================= URL / 随机 ================= */
    /** 读取查询参数：u.query('id') */
    query: function (name) {
      return new URLSearchParams(w.location.search).get(name);
    },
    /** 更新查询参数（不刷新页面），用于标签筛选状态同步 */
    hashParam: function (name, val) {
      var sp = new URLSearchParams(w.location.search);
      if (val === null) sp.delete(name); else sp.set(name, val);
      return w.location.pathname + '?' + sp.toString();
    },
    /** [min, max) 随机整数 */
    rand: function (min, max) { return Math.floor(Math.random() * (max - min)) + min; },
    /** 由字符串确定性生成 0~359 色相：同一昵称头像颜色稳定 */
    hueOf: function (str) {
      var s = String(str || ''), h = 0;
      for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
      return h;
    },
    /** 移动端判定（宽度阈值 + 触屏特征双重判断） */
    isMobile: function () {
      return w.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in w && w.innerWidth < 900);
    }
  };

  NB.u = u;
})(window);
