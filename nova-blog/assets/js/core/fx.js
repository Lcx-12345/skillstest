/* ============================================================
   NOVA BLOG - 特效引擎 (fx.js)
   粒子星云画布 / 流光线条 / 光带 / 鼠标光晕 / 点击烟花 / 波纹
   滚动渐入 / 打字机 / 数字滚动 / 页面转场 / 加载进度条
   性能策略：rAF 统一驱动、页面隐藏自动暂停、移动端降级粒子数
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var reduced = w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  NB.fx = {};
  var rafId = null, running = true;

  /* ============ 1. 星空粒子画布（悬浮粒子点阵 + 引力连线） ============ */
  function particles() {
    var cv = u.el('canvas', { id: 'fx-canvas', style: 'position:fixed;inset:0;z-index:0;pointer-events:none' });
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(w.devicePixelRatio || 1, 2);
    var isMobile = u.isMobile();
    var COUNT = reduced ? 0 : (isMobile ? Math.round(NB.CFG.particleCount * 0.45) : NB.CFG.particleCount);
    var mouse = { x: -9999, y: -9999 };

    var P = [];
    function resize() {
      W = w.innerWidth; H = w.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn() {
      P = [];
      for (var i = 0; i < COUNT; i++) {
        P.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: 0.7 + Math.random() * 1.7,
          hue: 175 + Math.random() * 110      // 青色 → 紫色色相带
        });
      }
    }
    resize(); spawn();
    w.addEventListener('resize', u.debounce(function () { resize(); spawn(); }, 250));

    // 鼠标/触点坐标用于引力场（passive 监听不阻塞滚动）
    w.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    w.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });

    function frame() {
      if (running) {
        ctx.clearRect(0, 0, W, H);
        var acc = (NB.theme && document.documentElement.getAttribute('data-theme') === 'light') ? 0.55 : 1;
        for (var i = 0; i < P.length; i++) {
          var p = P[i];
          // 布朗微扰 + 鼠标引力
          p.vx += (Math.random() - 0.5) * 0.015;
          p.vy += (Math.random() - 0.5) * 0.015;
          var dx = mouse.x - p.x, dy = mouse.y - p.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 150 * 150 && d2 > 100) {
            var d = Math.sqrt(d2), f = (1 - d / 150) * 0.03;
            p.vx += dx / d * f; p.vy += dy / d * f;
          }
          p.vx *= 0.99; p.vy *= 0.99;
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
          p.x += p.vx; p.y += p.vy;
          ctx.beginPath();
          ctx.fillStyle = 'hsla(' + p.hue + ',90%,68%,' + 0.5 * acc + ')';
          ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fill();
        }
        // 邻近连线：仅遍历后半部分与前半部分配对，控制 O(n²) 规模
        ctx.lineWidth = 0.6;
        for (var a = 0; a < P.length; a += 2) {
          for (var b = a + 1; b < P.length; b++) {
            var q = P[b], dx2 = P[a].x - q.x, dy2 = P[a].y - q.y, dd = dx2 * dx2 + dy2 * dy2;
            if (dd < 110 * 110) {
              ctx.strokeStyle = 'hsla(200,90%,70%,' + (0.14 * (1 - dd / (110 * 110))) * acc + ')';
              ctx.beginPath();
              ctx.moveTo(P[a].x, P[a].y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
      rafId = requestAnimationFrame(frame);
    }
    frame();

    // 页面隐藏时暂停渲染，省电省内存
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !rafId) frame();
      if (!running && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    });
  }

  /* ============ 2. 星轨流光线条（DOM 生成随机流星） ============ */
  function starLines() {
    if (reduced) return;
    var box = u.el('div', { class: 'star-lines' });
    for (var i = 0; i < 14; i++) {
      var s = u.el('i');
      s.style.left = u.rand(0, 100) + 'vw';
      s.style.animationDuration = u.rand(7, 16) + 's';
      s.style.animationDelay = u.rand(0, 14) + 's';
      s.style.opacity = 0.3 + Math.random() * 0.5;
      box.appendChild(s);
    }
    document.body.appendChild(box);
  }

  /* ============ 3. 全屏流动光带 ============ */
  function lightBands() {
    var box = u.el('div', { class: 'light-bands' }, '<div class="band"></div><div class="band"></div><div class="band"></div>');
    document.body.appendChild(box);
  }

  /* ============ 4. 鼠标跟随光晕 + 光标点 ============ */
  function cursor() {
    if (w.matchMedia('(hover: none)').matches) return;   // 触屏设备跳过
    var glow = u.el('div', { id: 'cursor-glow' });
    var dot = u.el('div', { id: 'cursor-dot' });
    document.body.appendChild(glow);
    document.body.appendChild(dot);
    var gx = 0, gy = 0, tx = 0, ty = 0, dx = 0, dy = 0, mx = 0, my = 0, inited = false;
    w.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!inited) { gx = tx = mx; gy = ty = my; dx = mx; dy = my; inited = true; glow.style.opacity = 1; dot.style.opacity = 1; }
    }, { passive: true });
    // 可交互元素上光标点放大描边
    document.addEventListener('pointerover', function (e) {
      var hit = e.target.closest('a,button,.btn,.tool-btn,.icon-btn,input,textarea,.tc-tag,.article-card,.page-btn,.nav-item,.switch,.wall-item,.mode-tag');
      dot.classList.toggle('hovering', !!hit);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { glow.style.opacity = 0; dot.style.opacity = 0; });

    (function loop() {
      // 光晕慢速跟随（lerp 缓动），光点快速跟随
      gx += (mx - gx) * 0.08; gy += (my - gy) * 0.08;
      dx += (mx - dx) * 0.35; dy += (my - dy) * 0.35;
      glow.style.transform = 'translate(' + (gx - 170) + 'px,' + (gy - 170) + 'px)';
      dot.style.left = dx + 'px'; dot.style.top = dy + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ============ 5. 点击绽放烟花 ============ */
  function fireworks() {
    if (reduced) return;
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest('input,textarea,#img-preview')) return;
      var colors = ['var(--accent)', 'var(--accent-3)', 'var(--accent-4)', '#f472b6', '#34d399'];
      var n = u.isMobile() ? 7 : 10;
      for (var i = 0; i < n; i++) {
        var p = u.el('i', { class: 'firework-particle' });
        var ang = (Math.PI * 2 / n) * i + Math.random() * 0.5;
        var dist = u.rand(36, 78);
        p.style.left = e.clientX + 'px';
        p.style.top = e.clientY + 'px';
        p.style.background = colors[i % colors.length];
        p.style.setProperty('--fx', Math.cos(ang) * dist + 'px');
        p.style.setProperty('--fy', Math.sin(ang) * dist + 'px');
        document.body.appendChild(p);
        (function (el) { setTimeout(function () { el.remove(); }, 900); })(p);
      }
    });
  }

  /* ============ 6. 点击波纹（按钮类元素内的墨水扩散） ============ */
  function ripple() {
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.btn, .tool-btn, .icon-btn, .page-btn, .rank-tab, .action-btn, .nav-item, .seg-btn, .mode-tag');
      if (!t) return;
      var rect = t.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ink = u.el('span', { class: 'ripple-ink' });
      ink.style.width = ink.style.height = size + 'px';
      ink.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ink.style.top = (e.clientY - rect.top - size / 2) + 'px';
      if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
      t.appendChild(ink);
      setTimeout(function () { ink.remove(); }, 700);
    });
  }

  /* ============ 7. 滚动渐入显现 ============ */
  function reveal() {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);   // 只显现一次，避免重复动画
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    // 给同批次元素自动错开延迟（--rv-delay 变量驱动 stagger）
    function scan() {
      var els = u.$$('.reveal:not(.in)');
      els.forEach(function (el, i) {
        if (!el.style.getPropertyValue('--rv-delay')) el.style.setProperty('--rv-delay', (i % 8) * 0.07 + 's');
        io.observe(el);
      });
    }
    scan();
    // 动态插入内容后可手动调用 NB.fx.rescan()
    NB.fx.rescan = scan;
  }

  /* ============ 8. 打字机 ============ */
  NB.fx.typewriter = function (el, text, speed) {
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
  };

  /* ============ 9. 数字滚动动画（统计大屏） ============ */
  NB.fx.countUp = function (el, to, dur) {
    dur = dur || 1200;
    var from = 0, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);   // easeOutCubic
      el.textContent = u.fmtNum(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  /* ============ 10. 页面转场（拦截站内跳转） ============ */
  NB.fx.transitionTo = function (url) {
    var mask = u.$('#page-transition');
    if (!mask) return;
    mask.classList.add('on');
    NB.audio.play('whoosh');
    setTimeout(function () { location.href = url; }, 320);
  };
  function pageTransition() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.indexOf('#') === 0 || a.target === '_blank') return;   // 锚点/外链不拦截
      if (!/\.html(\?.*|#.*)?$/.test(href.split('#')[0]) && href.indexOf('.html') < 0) return;
      e.preventDefault();
      NB.fx.transitionTo(href);
    });
  }

  /* ============ 11. 加载器（全屏动画 + 顶部进度条） ============ */
  NB.fx.loader = {
    el: null, bar: null, pct: 0, timer: null,
    init: function () {
      var self = this;
      // 全屏加载层（首访才显示完整动画，二次访问快速掠过）
      var screen = u.el('div', { id: 'loader-screen' },
        '<div class="loader-core"><div class="ring"></div><div class="ring"></div><div class="ring"></div><div class="nucleus"></div></div>' +
        '<div class="loader-text">NOVA BLOG SYSTEM BOOTING</div>' +
        '<div class="loader-bar-track"><div class="loader-bar-fill" id="loader-fill"></div></div>');
      document.body.appendChild(screen);
      this.el = screen;
      this.bar = u.$('#loader-fill', screen);
      // 顶部进度条
      var pb = u.el('div', { id: 'page-progress' });
      document.body.appendChild(pb);
      this.progress = pb;

      // 模拟分阶段加载进度（真实场景对应资源/数据请求）
      var stages = [22, 45, 68, 86, 100];
      var i = 0;
      this.timer = setInterval(function () {
        i++;
        if (i < stages.length) self.set(stages[i]);
        else clearInterval(self.timer);
      }, reduced ? 60 : 190);
    },
    set: function (pct) {
      this.pct = pct;
      if (this.bar) this.bar.style.width = pct + '%';
    },
    /** 加载完成：进度条补满 → 依次淡出 */
    done: function () {
      var self = this;
      clearInterval(this.timer);
      this.set(100);
      setTimeout(function () {
        if (self.el) self.el.classList.add('done');
        if (self.progress) {
          self.progress.style.width = '100%';
          setTimeout(function () { self.progress.style.opacity = 0; }, 250);
          setTimeout(function () { self.progress.style.width = '0%'; }, 900);
        }
      }, reduced ? 60 : 380);
    }
  };
  /** 顶部进度条轻量模式（不显示全屏层，用于切换页面/请求数据状态） */
  NB.fx.progress = function (pct, active) {
    var pb = u.$('#page-progress');
    if (!pb) return;
    pb.classList.toggle('active', active !== false);
    pb.style.width = pct + '%';
    if (pct >= 100) setTimeout(function () { pb.style.opacity = 0; }, 300);
  };

  /* ============ 12. 滚动视差（data-plx="系数" 的元素随滚动位移） ============ */
  function parallax() {
    if (reduced) return;
    var els = u.$$('[data-plx]');
    if (!els.length) return;
    w.addEventListener('scroll', u.throttle(function () {
      var sy = w.scrollY;
      els.forEach(function (el) {
        var k = parseFloat(el.getAttribute('data-plx')) || 0.2;
        el.style.transform = 'translateY(' + (sy * k) + 'px)';
      });
    }, 40), { passive: true });
  }

  /* ============ 统一初始化入口 ============ */
  NB.fx.init = function () {
    particles();       // 粒子星云画布（最底层）
    lightBands();      // 流动光带
    starLines();       // 星轨流光
    cursor();          // 鼠标光晕
    fireworks();       // 点击烟花
    ripple();          // 点击波纹
    reveal();          // 滚动渐入
    parallax();        // 视差
    pageTransition();  // 站内转场
  };
})(window);
