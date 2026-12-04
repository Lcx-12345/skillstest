/* ============================================================
   NOVA BLOG - 标签分类页逻辑 (pages/tags.js)
   标签热度分层 / 多标签批量归类查看 / URL 参数预选
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var selected = [];   // 已选标签（多选=批量归类查看）

  NB.boot('tags', function () {
    renderCloud();
    renderArticles();
    // 支持 URL 参数预选标签：tags.html?tag=Vue
    var pre = u.query('tag');
    if (pre) {
      toggleTag(pre, true);
    }
  });

  /* ================= 标签云（热度层级） ================= */
  function renderCloud() {
    var stats = NB.data.tagStats();
    var max = stats.length ? stats[0].count : 1;
    var cloud = u.$('#tag-cloud');
    cloud.innerHTML = stats.map(function (s) {
      // 热度分级：占比越高字号越大、颜色越暖（lv0~lv3）
      var lv = s.count >= Math.ceil(max * 0.7) ? 3 : s.count >= Math.ceil(max * 0.45) ? 2 : s.count >= 3 ? 1 : 0;
      var pct = Math.round(s.count / max * 100);
      return '<a class="tc-tag lv' + lv + '" data-tag="' + u.esc(s.tag) + '" title="' + s.count + ' 篇文章 · 热度 ' + pct + '%">' +
        u.esc(s.tag) + '<span class="cnt">' + s.count + '</span></a>';
    }).join('');
    cloud.addEventListener('click', function (e) {
      var tag = e.target.closest('.tc-tag');
      if (!tag) return;
      toggleTag(tag.getAttribute('data-tag'));
    });
  }

  function toggleTag(t, silent) {
    var i = selected.indexOf(t);
    if (i >= 0) selected.splice(i, 1); else selected.push(t);
    u.$$('#tag-cloud .tc-tag').forEach(function (el) {
      el.classList.toggle('active', selected.indexOf(el.getAttribute('data-tag')) >= 0);
    });
    // 批量操作工具条显隐
    var bar = u.$('#batch-bar');
    bar.style.display = selected.length ? 'flex' : 'none';
    u.$('#batch-info').innerHTML = selected.length
      ? '已批量选中 <b class="text-accent">' + selected.length + '</b> 个标签：' + selected.map(u.esc).join(' / ')
      : '';
    renderArticles();
    if (!silent) NB.audio.play('toggle');
  }

  /* ================= 系列文章聚合展示 ================= */
  function renderArticles() {
    var all = NB.data.all();
    var list = selected.length
      ? all.filter(function (a) {   // 多标签：命中任一即归类展示（UNION 语义）
        return a.tags.some(function (t) { return selected.indexOf(t) >= 0; });
      })
      : all;
    var box = u.$('#tag-articles');
    var empty = u.$('#tag-empty');
    if (!list.length) {
      box.innerHTML = '';
      empty.innerHTML = '<div class="glass empty-state"><div class="icon">🏷️</div>' +
        '<div class="title">暂无相关文章</div><div class="desc">这个标签下还没有内容</div></div>';
      return;
    }
    empty.innerHTML = '';
    list.sort(function (a, b) { return b.publishTime.localeCompare(a.publishTime); });
    box.innerHTML = list.map(function (a) {
      return '<div class="tech-card reveal" style="padding:16px;cursor:pointer" data-id="' + a.id + '">' +
        '<div style="height:80px;border-radius:10px;background:' + a.cover + ';margin-bottom:12px"></div>' +
        '<div class="ellipsis-2" style="font-size:.92rem;font-weight:700;color:var(--text-title);line-height:1.5;margin-bottom:8px">' + u.esc(a.title) + '</div>' +
        '<div style="font-size:.72rem;color:var(--text-dim);display:flex;gap:10px;flex-wrap:wrap">' +
        '<span>👁 ' + u.fmtNum(a.views) + '</span><span>❤ ' + u.fmtNum(a.likes) + '</span>' +
        '<span>🕒 ' + u.fmtDate(a.publishTime, 'YYYY-MM-DD') + '</span></div>' +
        '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' +
        a.tags.map(function (t) { return '<span class="badge">' + u.esc(t) + '</span>'; }).join('') + '</div></div>';
    }).join('');
    NB.fx.rescan();
    box.onclick = function (e) {
      var card = e.target.closest('[data-id]');
      if (card) NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-id'));
    };
  }
})(window);
