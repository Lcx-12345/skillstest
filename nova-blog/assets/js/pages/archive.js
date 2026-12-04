/* ============================================================
   NOVA BLOG - 文章归档页逻辑 (pages/archive.js)
   年 → 月两级时间轴 + 年份快捷导航 + 动态节点标识
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.boot('archive', function () {
    var groups = NB.data.archive();
    var total = NB.data.all().length;
    u.$('#timeline').innerHTML = groups.map(function (g, gi) {
      return '<div class="tl-year reveal" id="year-' + g.year + '">' +
        '<span class="tl-node"></span>' +
        '<h3><span class="grad-text">' + g.year + '</span><span class="cnt">' + g.count + ' 篇 · 占全站 ' + Math.round(g.count / total * 100) + '%</span></h3>' +
        g.months.map(function (m) {
          var MONTH_NAMES = { '01': '一月', '02': '二月', '03': '三月', '04': '四月', '05': '五月', '06': '六月', '07': '七月', '08': '八月', '09': '九月', '10': '十月', '11': '十一月', '12': '十二月' };
          return '<div class="tl-month" style="position:relative">' +
            '<span class="tm-node"></span>' +
            '<h4>▸ ' + (MONTH_NAMES[m.month] || m.month) + '（' + m.items.length + ' 篇）</h4>' +
            m.items.map(function (a) {
              return '<a class="tl-item" href="detail.html?id=' + a.id + '">' +
                '<span class="tl-date">' + u.fmtDate(a.publishTime, 'MM-DD HH:mm') + '</span>' +
                '<span class="tl-title">' + (a.pinned ? '📌 ' : '') + u.esc(a.title) + '</span>' +
                '<span class="tl-meta"><span>' + u.esc(a.category) + '</span><span>👁 ' + u.fmtNum(a.views) + '</span><span>❤ ' + u.fmtNum(a.likes) + '</span></span>' +
                '</a>';
            }).join('') + '</div>';
        }).join('') + '</div>';
    }).join('');

    // 年份快捷导航胶囊
    u.$('#year-nav').innerHTML = groups.map(function (g) {
      return '<button class="rank-tab" data-year="' + g.year + '">' + g.year + ' · ' + g.count + ' 篇</button>';
    }).join('') + '<button class="rank-tab active" data-year="all">全部 ' + total + ' 篇</button>';
    u.$('#year-nav').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-year]');
      if (!btn) return;
      var y = btn.getAttribute('data-year');
      u.$$('#year-nav .rank-tab').forEach(function (b) { b.classList.toggle('active', b === btn); });
      if (y === 'all') { u.scrollTo('#timeline', 110); return; }
      var target = u.$('#year-' + y);
      if (target) { u.scrollTo('#year-' + y, 110); NB.audio.play('whoosh'); }
    });
    NB.fx.rescan();
  });
})(window);
