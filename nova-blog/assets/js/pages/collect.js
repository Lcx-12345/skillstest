/* ============================================================
   NOVA BLOG - 个人收藏页逻辑 (pages/collect.js)
   收藏列表 / 单个取消 / 全选与批量取消收藏 / 关键词筛选 / 空状态
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  var checked = {};                        // 勾选状态 { 文章id: true }
  var kw = '';                             // 筛选关键词

  /** 渲染工具条：全选 / 批量取消 / 筛选输入 */
  function renderToolbar(list) {
    var box = u.$('#fav-toolbar');
    var checkedIds = list.filter(function (a) { return checked[a.id]; });
    box.style.display = list.length ? 'flex' : 'none';
    box.className = 'fav-toolbar reveal in';
    box.innerHTML =
      '<label class="fav-label"><input type="checkbox" class="fav-check" id="fav-all"' +
      (list.length && checkedIds.length === list.length ? ' checked' : '') + '> 全选</label>' +
      '<button class="btn btn-danger" id="fav-batch-del"' + (checkedIds.length ? '' : ' disabled') + '>🗑 批量取消收藏（' + checkedIds.length + '）</button>' +
      '<input class="input-nova" id="fav-kw" style="flex:1;min-width:160px" placeholder="🔎 筛选收藏内容（标题 / 标签 / 分类）" value="' + u.esc(kw) + '">' +
      '<span class="badge">⭐ 共 ' + list.length + ' 篇收藏</span>';

    // 全选 / 反全选
    u.$('#fav-all', box).addEventListener('change', function () {
      list.forEach(function (a) { checked[a.id] = this.checked; }, this);
      renderToolbar(list); renderList();
    });
    // 批量取消：确认后执行
    u.$('#fav-batch-del', box).addEventListener('click', function () {
      var ids = Object.keys(checked).filter(function (id) { return checked[id]; });
      if (!ids.length) return;
      NB.ui.confirm({ title: '批量取消收藏', icon: '🗑', text: '确定取消选中的 ' + ids.length + ' 篇收藏吗？', okText: '取消收藏' })
        .then(function (yes) {
          if (!yes) return;
          ids.forEach(function (id) { NB.data.toggleFav(id); });
          checked = {};
          NB.audio.play('submit');
          NB.ui.toast('已取消 ' + ids.length + ' 篇收藏', 'success');
          render();
        });
    });
    // 筛选输入防抖
    u.$('#fav-kw', box).addEventListener('input', u.debounce(function () {
      kw = this.value.trim();
      renderList();
    }, 200));
  }

  /** 收藏列表 */
  function renderList() {
    var box = u.$('#collect-list');
    var empty = u.$('#collect-empty');
    var list = NB.data.favArticles();
    if (!list.length) {
      box.innerHTML = '';
      empty.style.display = 'block';
      u.$('#fav-toolbar').style.display = 'none';
      return;
    }
    empty.style.display = 'none';
    // 关键词筛选：匹配标题 / 标签 / 分类
    var filtered = kw ? list.filter(function (a) {
      return u.matchText(kw, a.title) || a.tags.some(function (t) { return u.matchText(kw, t); }) || u.matchText(kw, a.category);
    }) : list;

    if (!filtered.length) {
      box.innerHTML = '<div class="empty-state reveal in"><div class="icon">🔭</div>' +
        '<div class="title">没有匹配的收藏</div><div class="desc">换个关键词试试</div></div>';
      NB.fx.rescan();
      return;
    }

    box.innerHTML = filtered.map(function (a) {
      return '<div class="article-card reveal" style="cursor:default">' +
        '  <input type="checkbox" class="fav-check" style="align-self:center" data-check="' + a.id + '"' + (checked[a.id] ? ' checked' : '') + '>' +
        '  <div class="ac-cover" style="background:' + a.cover + '" data-goto="' + a.id + '" style="cursor:pointer"></div>' +
        '  <div class="ac-body">' +
        '    <h3 class="ac-title" data-goto="' + a.id + '" style="cursor:pointer">' + u.esc(a.title) + '</h3>' +
        '    <div class="ac-excerpt">' + u.esc(a.excerpt) + '</div>' +
        '    <div class="ac-tags"><span class="badge badge-accent">' + u.esc(a.category) + '</span>' +
        a.tags.map(function (t) { return '<span class="badge">' + u.esc(t) + '</span>'; }).join('') + '</div>' +
        '    <div class="ac-meta">' +
        '      <span>🕐 ' + a.publishTime.slice(0, 10) + '</span>' +
        '      <span class="ac-stat">❤ <b>' + u.fmtNum(a.likes) + '</b></span>' +
        '      <span class="ac-stat">👁 <b>' + u.fmtNum(a.reads) + '</b></span>' +
        '      <button class="btn btn-danger" style="margin-left:auto;padding:5px 14px;font-size:12px" data-unfav="' + a.id + '">取消收藏</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    }).join('');

    // 列表事件委托：勾选 / 跳转 / 单个取消
    box.onclick = function (e) {
      var check = e.target.closest('[data-check]');
      if (check) { checked[check.getAttribute('data-check')] = check.checked; renderToolbar(NB.data.favArticles()); return; }
      var go = e.target.closest('[data-goto]');
      if (go) { NB.fx.transitionTo('detail.html?id=' + go.getAttribute('data-goto')); return; }
      var unfav = e.target.closest('[data-unfav]');
      if (unfav) {
        var id = unfav.getAttribute('data-unfav');
        NB.ui.confirm({ title: '取消收藏', icon: '⭐', text: '确定将这篇文章移出收藏舱吗？', okText: '移出' })
          .then(function (yes) {
            if (!yes) return;
            NB.data.toggleFav(id);
            delete checked[id];
            NB.audio.play('submit');
            NB.ui.toast('已移出收藏', 'info');
            render();
          });
      }
    };
    NB.fx.rescan();
  }

  function render() {
    var list = NB.data.favArticles();
    renderToolbar(list);
    renderList();
  }

  NB.boot('collect', render);
})(window);
