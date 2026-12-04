/* ============================================================
   NOVA BLOG - 留言板逻辑 (pages/message.js)
   留言发布（校验+防刷） / 楼层展示 / 删除本人留言 / 实时统计
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;
  var AV_COLORS = ['linear-gradient(135deg,#38bdf8,#a78bfa)', 'linear-gradient(135deg,#34d399,#22d3ee)', 'linear-gradient(135deg,#fb923c,#f472b6)', 'linear-gradient(135deg,#a78bfa,#f472b6)', 'linear-gradient(135deg,#f43f5e,#f59e0b)'];

  NB.boot('message', function () {
    renderStats();
    renderList();
    bindForm();
    renderTips();
  });

  /* ================= 留言统计 ================= */
  function renderStats() {
    var list = NB.data.messages();
    var mine = list.filter(function (m) { return m.mine; }).length;
    u.$('#msg-stats').innerHTML =
      '<div style="display:flex;gap:26px;flex-wrap:wrap;align-items:center">' +
      '<div><div class="grad-text" style="font-size:1.8rem;font-weight:900;font-family:Orbitron,monospace">' + list.length + '</div><div style="font-size:.7rem;color:var(--text-dim)">累计留言</div></div>' +
      '<div><div class="grad-text" style="font-size:1.8rem;font-weight:900;font-family:Orbitron,monospace">' + mine + '</div><div style="font-size:.7rem;color:var(--text-dim)">我的留言</div></div>' +
      '<div><div class="grad-text" style="font-size:1.8rem;font-weight:900;font-family:Orbitron,monospace">' + new Set(list.map(function (m) { return m.nick; })).size + '</div><div style="font-size:.7rem;color:var(--text-dim)">参与访客</div></div>' +
      '<div style="margin-left:auto;font-size:.78rem;color:var(--text-dim)">💬 留言按时间倒序排列，你的留言保存在本地浏览器</div></div>';
  }

  /* ================= 留言列表 ================= */
  function renderList() {
    var list = NB.data.messages();
    var box = u.$('#msg-list');
    var empty = u.$('#msg-empty');
    if (!list.length) {
      box.innerHTML = '';
      empty.innerHTML = '<div class="glass empty-state"><div class="icon">💬</div>' +
        '<div class="title">留言板空空如也</div><div class="desc">成为第一个留下脚印的星际旅人吧</div></div>';
      return;
    }
    empty.innerHTML = '';
    box.innerHTML = list.map(function (m, i) {
      var floor = list.length - i;   // 楼层：最新为最高层
      return '<div class="message-item">' +
        '<div class="msg-avatar" style="background:' + AV_COLORS[u.hueOf(m.nick) % AV_COLORS.length] + '">' + u.esc(m.nick.slice(0, 1).toUpperCase()) + '</div>' +
        '<div class="msg-body">' +
        '<div class="msg-head"><span class="msg-nick">' + u.esc(m.nick) + '</span>' +
        '<span class="msg-time">' + u.esc(m.time) + '</span>' +
        '<span class="msg-floor">#' + floor + ' 楼</span>' +
        (m.mine ? '<span class="msg-floor" style="color:#34d399;border-color:#34d399">我的</span>' : '') + '</div>' +
        '<div class="msg-content">' + u.esc(m.content) + '</div>' +
        '<div class="msg-ops">' + (m.mine ? '<button class="del" data-del="' + m.id + '">🗑 删除这条留言</button>' : '') +
        '<button data-copy="' + i + '">📋 复制内容</button></div>' +
        '</div></div>';
    }).join('');
    NB.fx.rescan();

    box.onclick = function (e) {
      var del = e.target.closest('[data-del]');
      if (del) {
        NB.ui.confirm({ title: '删除留言', icon: '🗑', text: '删除后无法恢复，确定删除这条留言吗？', okText: '删除' })
          .then(function (yes) {
            if (!yes) return;
            NB.data.removeMessage(del.getAttribute('data-del'));
            renderList(); renderStats();
            NB.ui.toast('留言已删除', 'success');
          });
        return;
      }
      var copy = e.target.closest('[data-copy]');
      if (copy) {
        var m = list[Number(copy.getAttribute('data-copy'))];
        u.copyText(m.nick + '：' + m.content, '留言内容已复制');
      }
    };
  }

  /* ================= 发布表单（校验 + 字数 + 防刷） ================= */
  function bindForm() {
    var ta = u.$('#msg-content');
    var nick = u.$('#msg-nick');
    nick.value = NB.data.settings().nick || '';    // 自动记忆上次昵称
    ta.addEventListener('input', function () {
      u.$('#msg-count').textContent = ta.value.length;
      ta.classList.toggle('invalid', ta.value.trim().length > 0 && ta.value.trim().length < NB.CFG.messageMin);
    });
    u.$('#msg-submit').addEventListener('click', function () {
      var r = NB.data.addMessage(nick.value, ta.value);
      if (!r.ok) {
        NB.ui.toast(r.msg, 'error');
        NB.audio.play('error');
        u.vibrate(40);
        return;
      }
      NB.audio.play('submit');
      NB.ui.toast('留言发布成功，感谢你的分享！', 'success');
      ta.value = '';
      u.$('#msg-count').textContent = '0';
      renderList(); renderStats();
      u.scrollTo('#msg-stats', 90);
    });
  }

  /* ================= 留言板小贴士 ================= */
  function renderTips() {
    u.$('#msg-tips').innerHTML = '<div class="sp-title">🧭 板块指引</div>' +
      '<ul class="hot-read" style="list-style:none">' +
      '<li><span class="hr-rank">💬</span><span style="color:var(--text-sub);font-size:.78rem">留言板面向全站访客公开，言论会被保留展示</span></li>' +
      '<li><span class="hr-rank">🔒</span><span style="color:var(--text-sub);font-size:.78rem">所有数据仅存于你的浏览器本地，不上传服务器</span></li>' +
      '<li><span class="hr-rank">⏱</span><span style="color:var(--text-sub);font-size:.78rem">两次留言之间需间隔 8 秒，防止刷屏失礼</span></li>' +
      '<li><span class="hr-rank">🗑</span><span style="color:var(--text-sub);font-size:.78rem">只有你本人发布的留言可以删除</span></li>' +
      '</ul>' +
      '<div style="margin-top:14px"><a href="index.html" class="btn btn-sm">← 返回首页</a></div>';
  }
})(window);
