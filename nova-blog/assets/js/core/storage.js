/* ============================================================
   NOVA BLOG - 本地存储封装 (storage.js)
   统一 JSON 序列化 + 前缀隔离 + 降级兜底（隐私模式等异常场景
   自动退化为内存 Map，保证功能可用不报错）
   ============================================================ */
(function (w) {
  'use strict';
  var MEM = {};  // 内存兜底仓库

  // 内部读取：优先 localStorage，失败退内存
  function rawGet(key) {
    try { return w.localStorage.getItem(key); } catch (e) { return MEM[key] !== undefined ? MEM[key] : null; }
  }
  function rawSet(key, val) {
    MEM[key] = val;
    try { w.localStorage.setItem(key, val); } catch (e) { /* 隐私模式静默降级 */ }
  }

  w.NB.store = {
    /** 读取并反序列化，def 为缺省值 */
    get: function (key, def) {
      var s = rawGet(key);
      if (s === null || s === undefined) return def;
      try { return JSON.parse(s); } catch (e) { return def; }
    },
    /** 序列化写入（对象/数组/原始值均可） */
    set: function (key, val) { rawSet(key, JSON.stringify(val)); },
    /** 会话级存储（关闭标签页即失效），用于单次会话标记 */
    session: {
      get: function (key, def) {
        try {
          var s = sessionStorage.getItem(key);
          return s === null ? def : JSON.parse(s);
        } catch (e) { return def; }
      },
      set: function (key, val) {
        try { sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
      }
    },
    /** 清空本站全部本地数据（设置抽屉内提供入口） */
    clearAll: function () {
      try {
        var del = [];
        for (var i = 0; i < w.localStorage.length; i++) {
          var k = w.localStorage.key(i);
          if (k && k.indexOf('nb_') === 0) del.push(k);
        }
        del.forEach(function (k) { w.localStorage.removeItem(k); });
      } catch (e) {}
    }
  };
})(window);
