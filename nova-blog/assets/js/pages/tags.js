/* ============================================================
   NOVA BLOG - 标签汇总页逻辑 (pages/tags.js)
   标签热度云（四级热度）+ 多标签叠加归类（UNION 并集）+
   URL ?tag= 预选 + 批量归类工具条 + 归类结果列表
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  var selected = [];                      // 当前选中的标签集合

  /** 单张紧凑文章卡（归类结果） */
  function cardHtml(a) {
    return '<a class="article-card holo-border' + (a.pinned ? ' is-pinned' : '') + ' reveal" href="detail.html?id=' + a.id + '">' +
      (a.pinned ? '<span class="pin-badge">📌 置顶</span>' : '') +
      '<div class="ac-cover" style="background:' + a.cover + '"></div>' +
      '<div class="ac-body">' +
      '  <h3 class="ac-title">' + u.esc(a.title) + '</h3>' +
      '  <div class="ac-excerpt">' + u.esc(a.excerpt) + '</div>' +
      '  <div class="ac-tags">' +
      '    <span class="badge badge-accent">' + u.esc(a.category) + '</span>' +
      a.tags.map(function (t) { return '<span class="badge">🏷️ ' + u.esc(t) + '</span>'; }).join('') +
      '  </div>' +
      '  <div class="ac-meta">' +
      '    <span>🕐 ' + a.publishTime.slice(0, 10) + '</span>' +
      '    <span class="ac-stat">👁 <b>' + u.fmtNum(a.reads) + '</b></span>' +
      '    <span class="ac-stat">❤ <b>' + u.fmtNum(a.likes) + '</b></span>' +
      '  </div>' +
      '</div></a>';
  }

  /** 渲染标签热度云 */
  function renderCloud() {
    var cloud = u.$('#tags-cloud');
    var stats = NB.data.tagStats();
    var max = stats.length ? stats[0].count : 1;
    cloud.innerHTML = stats.map(function (it) {
      var lv = it.count >= Math.max(4, max) ? 'lv3' : it.count >= 3 ? 'lv2' : it.count >= 2 ? 'lv1' : 'lv0';
      var active = selected.indexOf(it.tag) > -1 ? ' active' : '';
      return '<button class="tag-item ' + lv + active + '" data-tag="' + u.esc(it.tag) + '">' +
        u.esc(it.tag) + '<span class="tn">' + it.count + '篇</span></button>';
    }).join('');
  }

  /** 批量归类工具条：已选标签 chips + 一键清空 */
  function renderToolbar() {
    var bar = u.$('#tag-toolbar');
    if (!selected.length) { bar.style.display = 'none'; bar.innerHTML = ''; renderResult(); return; }
    bar.style.display = 'block';
    bar.className = 'tag-result-head reveal in';
    bar.innerHTML = '🧩 已选标签（任一匹配即归类）：' +
      selected.map(function (t) {
        return '<span class="filter-chip" data-rm="' + u.esc(t) + '">' + u.esc(t) + ' ✕</span>';
      }).join('') +
      '<span class="filter-clear" id="tag-clear">一键清空 ✕</span>';
    bar.onclick = function (e) {
      var chip = e.target.closest('[data-rm]');
      if (chip) selected.splice(selected.indexOf(chip.getAttribute('data-rm')), 1);
      if (e.target.id === 'tag-clear') selected = [];
      syncUrl(); renderAll();
    };
    renderResult();
  }

  /** 归类结果：无选择时展示全部文章；有选择时按 UNION 并集过滤 */
  function renderResult() {
    var box = u.$('#tag-result');
    var list = NB.data.all().sort(function (a, b) { return b.publishTime.localeCompare(a.publishTime); });
    if (selected.length) {
      list = list.filter(function (a) {
        return selected.some(function (t) { return a.tags.indexOf(t) > -1; });
      });
    }
    if (!list.length) {
      box.innerHTML = '<div class="empty-state reveal in"><div class="icon">🛰️</div>' +
        '<div class="title">该标签组合下暂无文章</div><div class="desc">换个标签试试，或清空筛选条件</div></div>';
      NB.fx.rescan();
      return;
    }
    box.innerHTML =
      '<div class="tag-result-head">📦 ' + (selected.length ? '归类结果' : '全部文章') +
      ' 共 <b>' + list.length + '</b> 篇</div>' +
      list.map(cardHtml).join('');
    NB.fx.rescan();
  }

  /** 同步 URL ?tag=a,b 便于分享归类视图 */
  function syncUrl() {
    var hash = w.location.hash || '';
    var qs = selected.length ? '?tag=' + encodeURIComponent(selected.join(',')) : '';
    w.history.replaceState(null, '', w.location.pathname + qs + hash);
  }

  function renderAll() { renderCloud(); renderToolbar(); }

  NB.boot('tags', function () {
    // URL ?tag= 预选（支持逗号分隔多标签）
    var pre = u.query('tag');
    if (pre) selected = pre.split(',').filter(Boolean).slice(0, 6);

    renderAll();

    // 标签点击：加入/移出选中集合（批量归类）
    u.$('#tags-cloud').addEventListener('click', function (e) {
      var btn = e.target.closest('.tag-item');
      if (!btn) return;
      var tag = btn.getAttribute('data-tag');
      var i = selected.indexOf(tag);
      if (i > -1) selected.splice(i, 1); else selected.push(tag);
      u.vibrate(10);
      syncUrl();
      renderAll();
    });
  });
})(window);
