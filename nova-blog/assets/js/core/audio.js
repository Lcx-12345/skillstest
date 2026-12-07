/* ============================================================
   NOVA BLOG - 音效引擎 (core/audio.js)
   WebAudio 合成音效（零音频文件，离线可用）：
   - RECIPES 描述每种音效的振荡器参数（频率曲线 + 波形 + 时长）
   - 首次用户手势时惰性创建 AudioContext（浏览器自动播放策略）
   - 全局 pointerdown 委派：按钮类元素自动触发点击音
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB;
  var ctx = null;      // AudioContext 单例
  var lastPlay = 0;    // 全局节流：90ms 内重复触发忽略，防止密集点击噪音

  /** 音效配方：type 波形，f 频率数组（随时间取样），dur 时长(ms)，gain 峰值音量系数 */
  var RECIPES = {
    click:  { type: 'triangle', f: [520, 380],          dur: 70,  gain: 0.25 },
    like:   { type: 'sine',     f: [523, 659, 784],     dur: 180, gain: 0.35 }, // C-E-E 上行琶音，欢快感
    fav:    { type: 'sine',     f: [659, 880],          dur: 150, gain: 0.35 },
    submit: { type: 'sine',     f: [523, 784, 1046],    dur: 220, gain: 0.35 },
    toggle: { type: 'square',   f: [440, 660],          dur: 90,  gain: 0.15 },
    error:  { type: 'sawtooth', f: [330, 220, 165],     dur: 240, gain: 0.25 },
    whoosh: { type: 'triangle', f: [880, 220],          dur: 160, gain: 0.2  }
  };

  function ensureCtx() {
    if (ctx) return ctx;
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    return ctx;
  }

  NB.audio = {
    /** 播放命名音效：NB.audio.play('like') */
    play: function (name) {
      var s = NB.data.settings();
      if (!s.audio) return;                       // 用户关闭音效
      var now = Date.now();
      if (now - lastPlay < 90) return;            // 节流
      lastPlay = now;

      var ac = ensureCtx();
      if (!ac) return;
      if (ac.state === 'suspended') { ac.resume(); } // iOS 需手动恢复

      var recipe = RECIPES[name] || RECIPES.click;
      var t0 = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = recipe.type;
      // 频率包络：把配方里的频率序列均匀铺在时长上，形成滑音
      osc.frequency.setValueAtTime(recipe.f[0], t0);
      recipe.f.forEach(function (freq, i) {
        osc.frequency.linearRampToValueAtTime(freq, t0 + (recipe.dur / 1000) * ((i + 1) / recipe.f.length));
      });
      // 音量包络：快起慢落，避免爆音
      var vol = (s.audioVol / 100) * recipe.gain;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.001), t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + recipe.dur / 1000);
      osc.connect(gain).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + recipe.dur / 1000 + 0.05);
    },

    /** 全局点击音委派：所有按钮/卡片可点元素自动带反馈音 */
    bindGlobal: function () {
      document.addEventListener('pointerdown', function (e) {
        var hit = e.target.closest('button, .btn, .article-card, .rank-tab, .tag-item, .toc-item, .pn-card, .seg-btn, .page-btn, .tool-btn');
        if (hit) NB.audio.play('click');
      }, true);
    }
  };
})(window);
