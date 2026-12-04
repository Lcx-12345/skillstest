/* ============================================================
   NOVA BLOG - 404 兜底页逻辑 (pages/notfound.js)
   倒计时自动返航 / 可取消 / 记录异常访问来源
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var left = 10;          // 倒计时秒数
  var timer = null;

  NB.boot('404', function () {
    // 记录异常访问（本地留存：异常路径 → 次数），便于站长排查
    try {
      var bad = NB.store.get('nb_bad_paths', {});
      var path = location.pathname.split('/').pop() || '(root)' + location.search;
      bad[path] = (bad[path] || 0) + 1;
      NB.store.set('nb_bad_paths', bad);
    } catch (e) {}

    // 自动返航倒计时
    var el = u.$('#nf-count');
    timer = setInterval(function () {
      left--;
      if (el) el.textContent = left;
      if (left <= 0) {
        clearInterval(timer);
        NB.fx.transitionTo('index.html');
      }
    }, 1000);

    // 拒绝返航：取消倒计时
    u.$('#nf-stay').addEventListener('click', function () {
      clearInterval(timer);
      NB.ui.toast('已取消自动返航，你可以自由探索', 'info');
      this.textContent = '🚀 已取消倒计时';
    });
  });
})(window);
