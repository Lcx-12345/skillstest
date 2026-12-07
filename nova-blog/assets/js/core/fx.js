/* ============================================================
   NOVA BLOG - 特效引擎 (core/fx.js)
   粒子星云画布 / 光标跟随光晕 / 点击烟花与波纹 / 滚动渐入与视差 /
   打字机 / 数字滚动 / 页面转场 / 全屏加载器 / 顶部进度条
   性能策略：
   - 粒子画布单一 rAF 驱动；页面隐藏(visibilitychange)自动暂停
   - 移动端粒子数量减半、禁用光标跟随，保证低性能设备流畅
   - 渐入动画用 IntersectionObserver 惰性触发，离开视口不占资源
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.fx = {
    /* ================= 1. 粒子星云画布 ================= */
    particles: function () {
      var canvas = u.$('#fx-canvas');
      if (!canvas || canvas.dataset.ready) return;
      canvas.dataset.ready = '1';
      var ctx = canvas.getContext('2d');
      var W, H, dots = [], rafId = null;
      var mobile = u.isMobile();
      var COUNT = mobile ? 40 : 90;      // 移动端减半保流畅
      var LINK = mobile ? 90 : 120;      // 连线距离阈值

      function resize() {
        W = canvas.width = w.innerWidth;
        H = canvas.height = w.innerHeight;
      }
      function spawn() {
        dots = [];
        for (var i = 0; i < COUNT; i++) {
          dots.push({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.6 + 0.4,
            hue: [190, 265, 45][u.rand(0, 3)]  // 青 / 紫 / 橙 三色系
          });
        }
      }
      function frame() {
        ctx.clearRect(0, 0, W, H);
        var i, j, a, b, dx, dy, dist;
        // 粒子漂移 + 边界回弹
        for (i = 0; i < dots.length; i++) {
          a = dots[i];
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > W) a.vx *= -1;
          if (a.y < 0 || a.y > H) a.vy *= -1;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, 6.283);
          ctx.fillStyle = 'hsla(' + a.hue + ',95%,70%,0.75)';
          ctx.fill();
        }
        // 邻近连线（距离越近越亮）
        for (i = 0; i < dots.length; i++) {
          for (j = i + 1; j < dots.length; j++) {
            a = dots[i]; b = dots[j];
            dx = a.x - b.x; dy = a.y - b.y;
            dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < LINK) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = 'hsla(200,90%,65%,' + (0.16 * (1 - dist / LINK)) + ')';
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          }
        }
        rafId = w.requestAnimationFrame(frame);
      }
      resize(); spawn();
      w.addEventListener('resize', u.debounce(function () { resize(); spawn(); }, 200));
      frame();
      // 标签页隐藏时暂停渲染，回流时恢复（省电省 CPU）
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { w.cancelAnimationFrame(rafId); rafId = null; }
        else if (!rafId) { frame(); }
      });
    },

    /* ================= 2. 鼠标跟随光晕 ================= */
    cursor: function () {
      if (u.isMobile()) return; // 触屏无 hover 光标，直接跳过
      var glow = u.$('#cursor-glow'), dot = u.$('#cursor-dot');
      if (!glow || !dot) return;
      var gx = 0, gy = 0, tx = 0, ty = 0;
      document.addEventListener('pointermove', u.throttle(function (e) {
        tx = e.clientX; ty = e.clientY;
        dot.style.left = tx + 'px'; dot.style.top = ty + 'px'; // 小点实时跟随
      }, 16));
      (function lerp() {
        gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;        // 光晕插值拖尾
        glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
        w.requestAnimationFrame(lerp);
      })();
    },

    /* ================= 3. 点击烟花绽放 ================= */
    fireworks: function () {
      document.addEventListener('pointerdown', function (e) {
        var colors = ['#22d3ee', '#a78bfa', '#fb923c', '#f472b6', '#38bdf8'];
        var n = u.isMobile() ? 8 : 14; // 移动端粒子数收敛
        for (var i = 0; i < n; i++) {
          var p = u.el('span', { class: 'firework-particle' });
          var angle = (Math.PI * 2 * i) / n + Math.random() * 0.5;
          var dist = 40 + Math.random() * 55;
          p.style.left = e.clientX + 'px';
          p.style.top = e.clientY + 'px';
          // 用 CSS 变量把飞行方向交给 keyframes，避免逐帧 JS 计算
          p.style.setProperty('--fx', (Math.cos(angle) * dist) + 'px');
          p.style.setProperty('--fy', (Math.sin(angle) * dist) + 'px');
          p.style.setProperty('--fc', colors[i % colors.length]);
          document.body.appendChild(p);
          setTimeout(function (node) { return function () { node.remove(); }; }(p), 750);
        }
      });
    },

    /* ================= 4. 点击波纹（按钮/卡片内部扩散） ================= */
    ripple: function () {
      document.addEventListener('pointerdown', function (e) {
        var host = e.target.closest('.btn, .tech-card, .article-card, .rank-tab, .page-btn, .tool-btn, .tag-item, .nav-item');
        if (!host) return;
        var rect = host.getBoundingClientRect();
        var ink = u.el('span', { class: 'ripple-ink' });
        var size = Math.max(rect.width, rect.height) * 2;
        ink.style.width = ink.style.height = size + 'px';
        ink.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ink.style.top = (e.clientY - rect.top - size / 2) + 'px';
        host.appendChild(ink);
        setTimeout(function () { ink.remove(); }, 650);
      });
    },

    /* ================= 5. 滚动渐入 ================= */
    varReveal: null,
    reveal: function () { this.rescan(); },
    /** 扫描并监听 .reveal 元素；动态渲染后（翻页/切榜单）需再次调用 */
    rescan: function () {
      if (!('IntersectionObserver' in w)) {
        // 老浏览器兜底：直接全部显示
        u.$$('.reveal').forEach(function (el) { el.classList.add('in'); });
        return;
      }
      if (!this.varReveal) {
        this.varReveal = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              NB.fx.varReveal.unobserve(en.target); // 只触发一次，避免重复动画
            }
          });
        }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
      }
      u.$$('.reveal:not(.in)').forEach(function (el) { NB.fx.varReveal.observe(el); });
    },

    /* ================= 6. 打字机（修复版：复用文本节点，避免文案累积） ================= */
    typewriter: function (el, text, speed) {
      speed = speed || 90;
      el.innerHTML = '';
      var cursorSpan = u.el('span', { class: 'typewriter-cursor' });
      // 复用同一个文本节点逐字更新，避免每次插入新节点造成文案累积
      var textNode = document.createTextNode('');
      el.appendChild(textNode);
      el.appendChild(cursorSpan);
      var i = 0;
      (function tick() {
        if (i <= text.length) {
          textNode.textContent = text.slice(0, i);
          i++;
          setTimeout(tick, speed + Math.random() * 50);
        }
      })();
    },

    /* ================= 7. 数字滚动（统计大屏 easeOutCubic） ================= */
    countUp: function (el, to, dur) {
      dur = dur || 1200;
      var from = 0, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = u.fmtNum(Math.round(from + (to - from) * eased));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    },

    /* ================= 8. 页面转场（站内跳转先淡出再跳） ================= */
    transitionTo: function (url) {
      var mask = u.$('#page-transition');
      NB.audio.play('whoosh');
      if (!mask) { w.location.href = url; return; }
      mask.classList.add('on');
      setTimeout(function () { w.location.href = url; }, 380);
    },

    /* ================= 9. 顶部阅读进度条 ================= */
    progress: function (pct) {
      var bar = u.$('#page-progress i');
      if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
    },

    /* ================= 10. 滚动视差（data-parallax 速度系数） ================= */
    parallax: function () {
      var els = u.$$('[data-parallax]');
      if (!els.length) return;
      w.addEventListener('scroll', u.throttle(function () {
        var y = w.scrollY;
        els.forEach(function (el) {
          var speed = Number(el.getAttribute('data-parallax')) || 0.2;
          el.style.transform = 'translateY(' + (y * speed) + 'px)';
        });
      }, 16));
    },

    /* ================= 11. 全屏加载动画 ================= */
    loader: {
      /** 初始化加载屏：逐步推进进度（页面资源加载进度模拟） */
      init: function () {
        var el = u.$('#loader-screen');
        if (!el) return;
        var bar = u.$('.loader-bar i', el), pctEl = u.$('.loader-pct', el);
        var pct = 0;
        // 阶段式推进：先快后慢，等 done() 收尾
        this._timer = setInterval(function () {
          pct = Math.min(pct + u.rand(6, 16), 90);
          if (bar) bar.style.width = pct + '%';
          if (pctEl) pctEl.textContent = pct + '%';
        }, 160);
      },
      /** 加载完成：进度冲 100% 后整体淡出并移除 */
      done: function () {
        var el = u.$('#loader-screen');
        if (!el) return;
        clearInterval(this._timer);
        var bar = u.$('.loader-bar i', el), pctEl = u.$('.loader-pct', el);
        if (bar) bar.style.width = '100%';
        if (pctEl) pctEl.textContent = '100%';
        setTimeout(function () {
          el.classList.add('done');
          setTimeout(function () { el.remove(); }, 650); // 淡出后彻底移除节点
        }, 260);
      }
    },

    /* ================= 12. 总入口 ================= */
    init: function () {
      this.particles();
      this.cursor();
      this.fireworks();
      this.ripple();
      this.reveal();
      this.parallax();
    }
  };
})(window);
