/* ============================================================
   NOVA BLOG - 本地存储适配层 (core/storage.js)
   封装 LocalStorage / SessionStorage：
   - 统一 JSON 序列化与异常兜底（隐私模式写入失败自动降级内存）
   - 所有业务模块只调用本层，不直接触碰 window.localStorage
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB;

  // 内存兜底仓：隐私模式下 storage 不可用时暂存数据，保证页面当次会话功能正常
  var mem = {};

  function safeGet(raw, def) {
    try {
      if (raw === null || raw === undefined) return def;
      var val = JSON.parse(raw);
      return val === undefined ? def : val;
    } catch (e) {
      return def; // 反序列化失败视为脏数据，回退默认值
    }
  }

  NB.store = {
    /** 读持久化数据：store.get('nb_likes', {}) */
    get: function (key, def) {
      try {
        if (w.localStorage) return safeGet(w.localStorage.getItem(key), def);
      } catch (e) { /* 隐私模式访问 localStorage 直接抛错 */ }
      return key in mem ? mem[key] : def;
    },

    /** 写持久化数据：store.set('nb_likes', {...}) */
    set: function (key, val) {
      mem[key] = val; // 无论成败都同步内存，读取路径保持一致
      try {
        if (w.localStorage) w.localStorage.setItem(key, JSON.stringify(val));
      } catch (e) { /* 写满或被禁时静默降级 */ }
      return val;
    },

    /** 读会话级数据（关闭标签页即失效） */
    session: function (key, val) {
      if (val === undefined) {
        try { return safeGet(w.sessionStorage.getItem(key), null); }
        catch (e) { return key in mem ? mem[key] : null; }
      }
      try { if (w.sessionStorage) w.sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) { mem[key] = val; }
      return val;
    },

    /** 清空本站全部本地数据（设置面板"重置数据"使用） */
    clearAll: function () {
      mem = {};
      try {
        var ls = w.localStorage, i;
        for (i = ls.length - 1; i >= 0; i--) {
          var k = ls.key(i);
          if (k && k.indexOf('nb_') === 0) ls.removeItem(k); // 只清本站前缀，不误伤其他站点数据
        }
      } catch (e) { /* 忽略 */ }
    }
  };
})(window);
