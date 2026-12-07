/* ============================================================
   NOVA BLOG - 文章归档页逻辑 (pages/archive.js)
   年→月两级时间轴 + 年份快捷导航 + 归档统计
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.boot('archive', function () {
    var archive = NB.data.archive();          // { 年份: [文章...] }，键为年份数字升序
    var years = Object.keys(archive).sort().reverse();   // 最新年份在前

    /* ---------- 归档统计 + 年份快捷导航 ---------- */
    var total = NB.data.all().length;
    var summary = u.$('#archive-summary');
    summary.innerHTML =
      '<h3 class="side-title">📊 时空档案总览</h3>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
      '  <span class="badge badge-accent">📡 全站共 ' + total + ' 篇广播</span>' +
      '  <span class="badge">🗓 跨度 ' + years[years.length - 1] + ' ~ ' + years[0] + ' 年</span>' +
      years.map(function (y) {
        // 年份文章数 = 该年各月份文章数之和（archive 为两级嵌套结构）
        var n = Object.keys(archive[y]).reduce(function (s, m) { return s + archive[y][m].length; }, 0);
        return '<button class="page-btn" data-year="' + y + '">' + y + ' 年 · ' + n + ' 篇</button>';
      }).join('') +
      '</div>';
    // 年份导航点击：平滑滚动到对应年份节点
    summary.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-year]');
      if (!btn) return;
      var y = u.$('#year-' + btn.getAttribute('data-year'));
      if (y) u.scrollTo(y, 90);
    });

    /* ---------- 时间轴：年 → 月 → 文章条目 ----------
       NB.data.archive() 返回 { 年份: { 月份: [文章...] } }，月份内已按日期倒序 */
    var html = '';
    years.forEach(function (y) {
      // 该年份下的月份键（01~12），倒序排列使最新月份在前
      var months = Object.keys(archive[y]).sort().reverse();
      var yearCount = months.reduce(function (s, m) { return s + archive[y][m].length; }, 0);
      html += '<div class="tl-year" id="year-' + y + '">' + y + ' 年<span class="sub" style="font-size:13px;font-weight:400;color:var(--text2);margin-left:10px">' + yearCount + ' 篇</span></div>';
      months.forEach(function (m) {
        html += '<div class="tl-month">🗓 ' + Number(m) + ' 月</div>';
        html += archive[y][m].map(function (a) {
          return '<div class="tl-item" data-goto="' + a.id + '">' +
            '  <span class="tl-date">' + a.publishTime.slice(5, 10) + '</span>' +
            '  <span class="tl-title">' + u.esc(a.title) + '</span>' +
            '  <span class="tl-meta">' + u.esc(a.category) + ' · ❤' + u.fmtNum(a.likes) + ' · 👁' + u.fmtNum(a.reads) + '</span>' +
            '</div>';
        }).join('');
      });
    });
    u.$('#timeline').innerHTML = html;

    // 条目点击：转场进入详情页
    u.$('#timeline').addEventListener('click', function (e) {
      var item = e.target.closest('[data-goto]');
      if (item) NB.fx.transitionTo('detail.html?id=' + item.getAttribute('data-goto'));
    });
  });
})(window);
