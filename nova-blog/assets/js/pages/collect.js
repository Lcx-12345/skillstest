/* ============================================================
   NOVA BLOG - 个人收藏页逻辑 (pages/collect.js)
   收藏列表 / 取消收藏 / 批量取消 / 关键词筛选 / 空状态
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var batchMode = false;      // 批量操作模式开关
  var checked = [];           // 勾选的文章 id

  NB.boot('collect', function () {
    renderList();
    bindBar();
    // 筛选输入防抖
    u.$('#fav-search').addEventListener('input', u.debounce(renderList, 200));
  });

  /* ================= 收藏列表渲染 ================= */
  function renderList() {
    var kw = u.$('#fav-search').value.trim().toLowerCase();
    var list = NB.data.favArticles();
    if (kw) {
      list = list.filter(function (a) {
        return (a.title + a.author + a.category + a.tags.join('')).toLowerCase().indexOf(kw) >= 0;
      });
    }
    var box = u.$('#fav-list');
    var empty = u.$('#fav-empty');
    var total = NB.data.favList().length;

    // 空状态区分"从未收藏"与"筛选无结果"
    if (!list.length) {
      box.innerHTML = '';
      empty.innerHTML = '<div class="glass empty-state"><div class="icon">' + (total ? '🔍' : '⭐') + '</div>' +
        '<div class="title">' + (total ? '没有匹配的收藏内容' : '收藏夹还是空的') + '</div>' +
        '<div class="desc">' + (total ? '换个筛选关键词试试' : '在文章详情页点击 ⭐ 收藏按钮，文章就会出现在这里') + '</div>' +
        (total ? '' : '<a href="index.html" class="btn btn-primary" style="margin-top:16px">🚀 去发现文章</a>') + '</div>';
      u.$('#collect-bar').style.display = 'none';
      return;
    }
    empty.innerHTML = '';
    box.innerHTML = list.map(function (a) {
      return '<div class="tech-card article-card reveal" data-id="' + a.id + '" style="position:relative;padding:16px">' +
        '<span class="fav-check' + (checked.indexOf(a.id) >= 0 ? ' on' : '') + '" data-check="' + a.id + '">✓</span>' +
        '<div style="height:96px;border-radius:12px;background:' + a.cover + ';margin-bottom:12px"></div>' +
        '<h3 class="ac-title ellipsis-2" style="font-size:.98rem">' + u.esc(a.title) + '</h3>' +
        '<div style="font-size:.72rem;color:var(--text-dim);margin-top:8px;display:flex;gap:10px;flex-wrap:wrap">' +
        '<span>👤 ' + u.esc(a.author) + '</span><span>🕒 ' + u.fmtDate(a.publishTime, 'YYYY-MM-DD') + '</span></div>' +
        '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<a class="btn btn-sm" href="detail.html?id=' + a.id + '">📖 阅读</a>' +
        '<button class="btn btn-sm btn-danger" data-unfav="' + a.id + '">✕ 取消收藏</button>' +
        '<span style="font-size:.7rem;color:var(--text-dim)">❤ ' + u.fmtNum(a.likes) + '</span></div>' +
        '</div>';
    }).join('');
    NB.fx.rescan();
    u.$('#collect-bar').style.display = 'flex';
    updateBar();

    // 卡片交互：勾选 / 取消收藏 / 点击卡片跳转
    box.onclick = function (e) {
      var chk = e.target.closest('[data-check]');
      if (chk) {
        var cid = chk.getAttribute('data-check');
        var i = checked.indexOf(cid);
        if (i >= 0) checked.splice(i, 1); else checked.push(cid);
        chk.classList.toggle('on', i < 0);
        updateBar();
        NB.audio.play('toggle');
        return;
      }
      var unfav = e.target.closest('[data-unfav]');
      if (unfav) {
        NB.data.removeFav(unfav.getAttribute('data-unfav'));
        NB.ui.toast('已取消收藏', 'success');
        renderList();
        return;
      }
      var card = e.target.closest('.article-card');
      if (card && !e.target.closest('.btn')) NB.fx.transitionTo('detail.html?id=' + card.getAttribute('data-id'));
    };
  }

  function updateBar() {
    u.$('#collect-info').innerHTML = '当前收藏 <b class="text-accent">' + NB.data.favList().length + '</b> 篇' +
      (batchMode ? ' · 已勾选 <b class="text-accent">' + checked.length + '</b> 篇' : '');
    u.$('#batch-mode').style.display = batchMode ? 'none' : 'inline-flex';
    u.$('#batch-remove').style.display = batchMode ? 'inline-flex' : 'none';
    u.$('#batch-cancel').style.display = batchMode ? 'inline-flex' : 'none';
  }

  function bindBar() {
    u.$('#batch-mode').addEventListener('click', function () {
      batchMode = true; checked = [];
      updateBar();
      NB.ui.toast('已进入批量模式，勾选文章后点击"批量取消收藏"', 'info');
    });
    u.$('#batch-cancel').addEventListener('click', function () {
      batchMode = false; checked = [];
      renderList();
    });
    u.$('#batch-remove').addEventListener('click', function () {
      if (!checked.length) { NB.ui.toast('请先勾选要取消收藏的文章', 'warn'); return; }
      NB.ui.confirm({
        title: '批量取消收藏', icon: '🗑',
        text: '将从收藏夹移除 <b>' + checked.length + '</b> 篇文章，确定继续吗？',
        okText: '批量移除'
      }).then(function (yes) {
        if (!yes) return;
        checked.forEach(function (id) { NB.data.removeFav(id); });
        NB.ui.toast('已批量取消 ' + checked.length + ' 篇收藏', 'success');
        checked = []; batchMode = false;
        renderList();
      });
    });
  }
})(window);
