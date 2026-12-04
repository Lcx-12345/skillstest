/* ============================================================
   NOVA BLOG - 音效引擎 (audio.js)
   WebAudio 合成音效（无需任何音频文件，离线零依赖）
   支持：点击 / 点赞 / 提交 / 切换 / 错误 五种音色 + 音量调节
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, ctx = null;

  /** 惰性创建 AudioContext（浏览器要求用户手势后才能出声） */
  function ensure() {
    if (!ctx) {
      var AC = w.AudioContext || w.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** 单音振荡器：freq 频率，dur 时长，type 波形，vol 相对音量 */
  function tone(freq, dur, type, vol, delay) {
    var c = ensure();
    if (!c) return;
    var s = NB.data.settings();
    if (!s.audio) return;
    var gain = c.createGain();
    var osc = c.createOscillator();
    var t0 = c.currentTime + (delay || 0);
    var v = Math.max(0.02, Math.min(1, (s.audioVol === undefined ? 0.5 : s.audioVol))) * (vol || 1) * 0.28;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(v, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** 各音效编谱：多个 tone 叠加/顺序形成旋律感 */
  var RECIPES = {
    click:  function () { tone(880, 0.07, 'triangle', 0.7); },
    like:   function () { tone(523, 0.1, 'sine', 0.8); tone(784, 0.12, 'sine', 0.9, 0.09); },
    fav:    function () { tone(659, 0.1, 'sine', 0.8); tone(880, 0.1, 'sine', 0.9, 0.08); tone(1047, 0.14, 'sine', 1, 0.16); },
    submit: function () { tone(440, 0.1, 'sine', 0.8); tone(554, 0.1, 'sine', 0.9, 0.1); tone(659, 0.18, 'sine', 1, 0.2); },
    toggle: function () { tone(300, 0.06, 'square', 0.35); tone(600, 0.06, 'square', 0.35, 0.05); },
    error:  function () { tone(220, 0.16, 'sawtooth', 0.5); tone(180, 0.2, 'sawtooth', 0.5, 0.12); },
    whoosh: function () { tone(180, 0.22, 'sine', 0.5); tone(360, 0.14, 'sine', 0.3, 0.03); }
  };

  NB.audio = {
    /** 播放指定音效；audio 关闭时静默 */
    play: function (name) {
      try { (RECIPES[name] || RECIPES.click)(); } catch (e) {}
    },
    /** 音量探测：播放一声极短弱音，用于设置抽屉预览 */
    probe: function () { this.play('toggle'); }
  };

  // 全局点击音效：对按钮类元素委派（节流避免密集点击刺耳）
  var lastClick = 0;
  document.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('.btn, .tool-btn, .icon-btn, .nav-item, .page-btn, .rank-tab, .action-btn, .wall-item, .sd-item, .mode-tag, .tc-tag, .seg-btn');
    if (!t) return;
    var now = Date.now();
    if (now - lastClick > 90) { lastClick = now; NB.audio.play('click'); }
  }, true);
})(window);
