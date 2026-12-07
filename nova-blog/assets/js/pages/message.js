/* ============================================================
   NOVA BLOG - 公共留言板逻辑 (pages/message.js)
   留言表单（昵称校验 + 字数限制 + 防刷频）/ 楼层号 / 删除本人留言
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /** 留言表单 */
  function renderForm() {
    var box = u.$('#message-form');
    var nick = NB.data.settings().nick;
    box.innerHTML =
      '<h3 class="side-title" style="margin-bottom:6px">✍️ 发射新信号</h3>' +
      '<div class="form-row" style="margin-top:12px">' +
      '  <input class="input-nova" id="m-nick" type="text" maxlength="' + NB.CFG.nickMax + '" placeholder="你的昵称（必填，' + NB.CFG.nickMax + ' 字以内）" value="' + u.esc(nick) + '">' +
      '</div>' +
      '<div class="form-row">' +
      '  <textarea class="input-nova" id="m-content" maxlength="' + NB.CFG.messageMax + '" placeholder="留言内容（' + NB.CFG.messageMin + '~' + NB.CFG.messageMax + ' 字），违规内容将被拦截"></textarea>' +
      '</div>' +
      '<div class="form-foot">' +
      '  <span class="char-count" id="m-count">0 / ' + NB.CFG.messageMax + '</span>' +
      '  <button class="btn btn-primary" id="m-submit">📡 发射留言</button>' +
      '</div>';
    // 字数实时计数
    u.$('#m-content', box).addEventListener('input', function () {
      var c = u.$('#m-count', box);
      c.textContent = this.value.length + ' / ' + NB.CFG.messageMax;
      c.classList.toggle('over', this.value.length > NB.CFG.messageMax);
    });
    // 提交：校验失败弹出规范提示；防刷频由 data.addMessage 内部兜底
    u.$('#m-submit', box).addEventListener('click', function () {
      var nickV = u.$('#m-nick', box).value;
      var content = u.$('#m-content', box).value;
      var r = NB.data.addMessage(nickV, content);
      if (!r.ok) { NB.ui.toast(r.msg, 'error'); NB.audio.play('error'); u.vibrate(30); return; }
      NB.audio.play('submit');
      u.vibrate(20);
      NB.ui.toast('信号已发射，留言成功 🛰️', 'success');
      u.$('#m-content', box).value = '';
      u.$('#m-count', box).textContent = '0 / ' + NB.CFG.messageMax;
      renderList();
    });
  }

  /** 留言列表：倒序展示，楼层号自下而上递增 */
  function renderList() {
    var box = u.$('#message-list');
    var empty = u.$('#message-empty');
    var list = NB.data.messages();               // 时间升序
    var total = list.length;
    u.$('#message-count').innerHTML = '📮 累计 <b style="color:var(--accent)">' + total + '</b> 条公开留言';
    if (!total) {
      box.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    /* messages() 返回时间倒序（最新在前），直接顺序渲染即可；
       楼层号 = 总数 - 下标：最早的留言是 #1 楼，最新留言楼层最高 */
    var html = '';
    for (var i = 0; i < total; i++) {
      var m = list[i];
      var floorNo = total - i;                     // 倒序列表：越靠前楼层越高
      var hue = u.hueOf(m.nick);
      html += '<div class="message-item reveal in">' +
        '  <span class="msg-avatar" style="--h:' + hue + '">' + u.esc(m.nick.charAt(0).toUpperCase()) + '</span>' +
        '  <div class="msg-main">' +
        '    <div class="msg-head">' +
        '      <span class="msg-nick">' + u.esc(m.nick) + (m.mine ? '<span class="mine-tag" style="margin-left:6px;font-size:10.5px;padding:1px 7px;border-radius:999px;background:linear-gradient(120deg,var(--accent),var(--accent2));color:#fff">我</span>' : '') + '</span>' +
        '      <span class="msg-floor">#' + floorNo + ' 楼</span>' +
        '      <span class="msg-time">' + m.time + '</span>' +
        '    </div>' +
        '    <div class="msg-content">' + u.esc(m.content) + '</div>' +
        (m.mine ? '<div class="msg-ops"><button class="msg-del" data-mid="' + m.id + '">🗑 删除这条留言</button></div>' : '') +
        '  </div>' +
        '</div>';
    }
    box.innerHTML = html;

    // 删除本人留言（确认防误触）
    box.onclick = function (e) {
      var del = e.target.closest('.msg-del');
      if (!del) return;
      var mid = del.getAttribute('data-mid');
      NB.ui.confirm({ title: '删除留言', icon: '🗑', text: '确定删除你发出的这条留言吗？', okText: '删除' })
        .then(function (yes) {
          if (!yes) return;
          NB.data.removeMessage(mid);
          NB.audio.play('toggle');
          NB.ui.toast('留言已删除', 'success');
          renderList();
        });
    };
  }

  NB.boot('message', function () {
    renderForm();
    renderList();
  });
})(window);
