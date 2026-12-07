/* ============================================================
   NOVA BLOG - 404 错误页逻辑 (pages/notfound.js)
   异常路径记录 / 10 秒倒计时自动返航 / 快捷跳转按钮
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.boot('404', function () {
    /* 记录异常访问路径（最多保留 20 条，便于排查失效链接） */
    try {
      var bad = NB.store.get(NB.CFG.KEY.badPaths, []);
      bad.push({ path: w.location.href, time: u.fmtDate(new Date(), true) });
      NB.store.set(NB.CFG.KEY.badPaths, bad.slice(-20));
    } catch (e) { /* 记录失败不影响主流程 */ }

    // 展示触达来源提示
    var info = u.$('#nf-badpath');
    if (info) info.textContent = '丢失坐标：' + w.location.pathname + w.location.search;

    /* 10 秒倒计时自动返航 */
    var left = 10;
    var counter = u.$('#notfound-count');
    var timer = setInterval(function () {
      left--;
      if (counter) counter.textContent = String(left);
      if (left <= 0) {
        clearInterval(timer);
        NB.fx.transitionTo('index.html');
      }
    }, 1000);

    /* 快捷按钮 */
    var home = u.$('#nf-go-home');
    if (home) home.addEventListener('click', function () {
      clearInterval(timer);
      NB.fx.transitionTo('index.html');
    });
    var msg = u.$('#nf-go-message');
    if (msg) msg.addEventListener('click', function () {
      clearInterval(timer);
      NB.fx.transitionTo('message.html');
    });
  });
})(window);
