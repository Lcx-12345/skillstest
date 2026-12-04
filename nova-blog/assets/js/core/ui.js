/* ============================================================
   NOVA BLOG - 交互 UI 组件 (ui.js)
   Toast 通知 / 确认弹窗 / 图片全屏预览 / 设置抽屉
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /* ---------------- Toast 通知 ---------------- */
  function ensureToastBox() {
    var box = u.$('#toast-box');
    if (!box) {
      box = u.el('div', { id: 'toast-box' });
      document.body.appendChild(box);
    }
    return box;
  }
  var ICONS = { success: '✅', error: '⛔', warn: '⚠️', info: '💫' };

  NB.ui = {
    toast: function (msg, type, dur) {
      var box = ensureToastBox();
      var item = u.el('div', { class: 'toast-item ' + (type || 'info') },
        '<span>' + (ICONS[type] || ICONS.info) + '</span><span>' + u.esc(msg) + '</span>');
      box.appendChild(item);
      u.vibrate(10);
      setTimeout(function () {
        item.classList.add('out');
        setTimeout(function () { item.remove(); }, 400);
      }, dur || 2600);
    },

    /* ---------------- 确认弹窗（返回 Promise<boolean>） ---------------- */
    confirm: function (opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        var mask = u.el('div', { class: 'modal-mask' });
        var panel = u.el('div', { class: 'modal-panel' });
        panel.innerHTML =
          '<h3><span>' + (opts.icon || '🛰️') + '</span>' + u.esc(opts.title || '操作确认') + '</h3>' +
          '<p class="text-sub" style="font-size:.9rem;margin-bottom:20px">' + (opts.html || u.esc(opts.text || '确定要执行该操作吗？')) + '</p>' +
          '<div style="display:flex;gap:12px;justify-content:flex-end">' +
          '<button class="btn btn-ghost" data-act="no">取消</button>' +
          '<button class="btn btn-primary" data-act="yes">' + u.esc(opts.okText || '确认') + '</button></div>';
        mask.appendChild(panel);
        document.body.appendChild(mask);
        requestAnimationFrame(function () { mask.classList.add('on'); });
        function close(val) {
          mask.classList.remove('on');
          setTimeout(function () { mask.remove(); }, 300);
          NB.audio.play(val ? 'submit' : 'click');
          resolve(val);
        }
        panel.addEventListener('click', function (e) {
          var act = e.target.closest('[data-act]');
          if (!act) return;
          close(act.getAttribute('data-act') === 'yes');
        });
        mask.addEventListener('click', function (e) { if (e.target === mask) close(false); });
      });
    },

    /* ---------------- 图片全屏预览（支持拖拽移动 + 缩放） ---------------- */
    previewImage: function (src, alt) {
      var prev = u.$('#img-preview');
      if (!prev) {
        prev = u.el('div', { id: 'img-preview' },
          '<button class="preview-close" title="关闭">✕</button>' +
          '<img class="preview-img" alt="预览图" draggable="false" />' +
          '<div class="preview-zoombar">' +
          '<button class="pz-btn" data-z="out">－</button>' +
          '<button class="pz-btn" data-z="in">＋</button>' +
          '<button class="pz-btn" data-z="reset">⟳</button></div>');
        document.body.appendChild(prev);
        bindPreview(prev);
      }
      var img = u.$('.preview-img', prev);
      img.src = src; img.alt = alt || '预览图';
      img.dataset.scale = 1; img.style.transform = 'scale(1) translate(0px,0px)';
      prev.classList.add('on');
      NB.audio.play('whoosh');
      function bindPreview(box) {
        var img = u.$('.preview-img', box), scale = 1, tx = 0, ty = 0;
        function apply() { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'; }
        box.addEventListener('click', function (e) {
          if (e.target === box || e.target.classList.contains('preview-close')) {
            box.classList.remove('on'); NB.audio.play('click');
          }
          var z = e.target.closest('[data-z]');
          if (z) {
            var act = z.getAttribute('data-z');
            scale = act === 'in' ? Math.min(4, scale * 1.25) : act === 'out' ? Math.max(0.4, scale / 1.25) : 1;
            if (act === 'reset') { tx = 0; ty = 0; }
            img.dataset.scale = scale; apply();
          }
        });
        // 拖拽移动（放大后才能看到移动效果）
        box.addEventListener('pointerdown', function (e) {
          if (e.target !== img) return;
          var sx = e.clientX, sy = e.clientY, ox = tx, oy = ty;
          box.style.cursor = 'grabbing';
          function move(ev) { tx = ox + ev.clientX - sx; ty = oy + ev.clientY - sy; apply(); }
          function up() { box.style.cursor = 'grab'; w.removeEventListener('pointermove', move); w.removeEventListener('pointerup', up); }
          w.addEventListener('pointermove', move);
          w.addEventListener('pointerup', up);
        });
        // ESC 关闭
        document.addEventListener('keydown', function esc(e) {
          if (e.key === 'Escape' && box.classList.contains('on')) box.classList.remove('on');
        });
      }
    },

    /* ---------------- 复制并提示（封装 utils.copyText） ---------------- */
    copy: function (text, msg) { u.copyText(text, msg); },

    /* ---------------- 设置抽屉 ---------------- */
    openSettings: function () {
      var s = NB.data.settings();
      var drawer = u.$('#settings-drawer');
      if (!drawer) { drawer = buildDrawer(); }
      renderDrawer(drawer, s);
      drawer.classList.add('on');
      u.$('#drawer-mask').classList.add('on');
      NB.audio.play('whoosh');
    },
    closeSettings: function () {
      var d = u.$('#settings-drawer');
      if (d) d.classList.remove('on');
      var m = u.$('#drawer-mask');
      if (m) m.classList.remove('on');
    }
  };

  /* ---------------- 抽屉构建（一次性创建 DOM，每次打开时重渲染） ---------------- */
  function buildDrawer() {
    var mask = u.el('div', { id: 'drawer-mask' });
    mask.addEventListener('click', function () { NB.ui.closeSettings(); });
    var drawer = u.el('div', { id: 'settings-drawer' });
    drawer.innerHTML =
      '<div class="drawer-head"><b style="letter-spacing:2px">⚙️ 控制中枢 SETTINGS</b>' +
      '<span class="icon-btn" id="drawer-close" style="width:32px;height:32px;font-size:.9rem">✕</span></div>' +
      '<div class="drawer-body" id="drawer-body"></div>';
    document.body.appendChild(mask);
    document.body.appendChild(drawer);
    u.$('#drawer-close', drawer).addEventListener('click', function () { NB.ui.closeSettings(); NB.audio.play('click'); });
    // 抽屉内部事件委派（渲染后绑定一次）
    drawer.addEventListener('click', function (e) {
      var t = e.target;
      var themeBtn = t.closest('[data-theme]');
      if (themeBtn) { NB.theme.set(themeBtn.getAttribute('data-theme')); NB.audio.play('toggle'); NB.ui.toast('主题已切换', 'success'); }
      var wallBtn = t.closest('[data-wall]');
      if (wallBtn) { NB.theme.setWall(wallBtn.getAttribute('data-wall')); NB.audio.play('toggle'); renderDrawer(drawer, NB.data.settings()); }
      var fsBtn = t.closest('[data-fs]');
      if (fsBtn) { NB.theme.setFontSize(fsBtn.getAttribute('data-fs')); NB.audio.play('toggle'); renderDrawer(drawer, NB.data.settings()); }
      var sw = t.closest('.switch');
      if (sw) {
        var key = sw.getAttribute('data-key');
        var cur = NB.data.settings()[key];
        NB.data.setSetting(obj(key, !cur));
        NB.audio.play('toggle');
        sw.classList.toggle('on', !cur);
        // 特殊联动：开关后的提示文案
        if (key === 'allowCopy') NB.ui.toast(!cur ? '已开启文本复制' : '已关闭文本复制', 'success');
        if (key === 'allowImgSave') NB.ui.toast(!cur ? '已允许图片另存' : '已禁止图片另存（右键已屏蔽）', 'success');
        if (key === 'audio') NB.audio.probe();
      }
      if (t.closest('#reset-all')) {
        NB.ui.confirm({ title: '重置全部数据', icon: '⚠️', text: '将清空本站所有本地数据（点赞、收藏、评论、留言、设置），此操作不可恢复！', okText: '确认重置' })
          .then(function (yes) {
            if (yes) { NB.store.clearAll(); NB.ui.toast('数据已重置，页面即将刷新', 'success'); setTimeout(function () { location.reload(); }, 900); }
          });
      }
      function obj(k, v) { var o = {}; o[k] = v; return o; }
    });
    // 音量滑块
    drawer.addEventListener('input', function (e) {
      if (e.target.id === 'audio-vol') {
        NB.data.setSetting({ audioVol: Number(e.target.value) });
        NB.audio.probe();
      }
    });
    return drawer;
  }

  function renderDrawer(drawer, s) {
    var themes = NB.theme.list();
    var walls = (w.NOVA_DATA && w.NOVA_DATA.wallpapers) || [];
    var body = u.$('#drawer-body', drawer);
    body.innerHTML =
      '<div class="drawer-group"><div class="g-title">🎨 主题 THEME</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      themes.map(function (t) {
        return '<button class="btn btn-sm" data-theme="' + t.id + '" style="' +
          (s.theme === t.id ? 'border-color:var(--accent);color:var(--accent);box-shadow:var(--shadow-glow)' : '') + '">' + t.icon + ' ' + t.name + '</button>';
      }).join('') + '</div></div>' +

      '<div class="drawer-group"><div class="g-title">🖼️ 壁纸 WALLPAPER</div><div class="wall-grid">' +
      walls.map(function (wp) {
        return '<div class="wall-item' + (s.wallpaper === wp.id ? ' active' : '') + '" data-wall="' + wp.id + '" title="' + wp.name + '">' +
          '<div style="position:absolute;inset:0;background:' + (wp.css === 'none' ? 'linear-gradient(135deg,#0b1224,#1b2b4a)' : wp.css) + ';background-size:' + (wp.size ? '44px 44px' : 'cover') + '"></div>' +
          '<div class="wall-name">' + wp.name + '</div></div>';
      }).join('') + '</div></div>' +

      '<div class="drawer-group"><div class="g-title">🔤 全站字号 FONT</div><div class="rs-seg" style="justify-content:flex-start">' +
      ['small', 'normal', 'large'].map(function (fs) {
        var names = { small: '小', normal: '标准', large: '大' };
        return '<button class="seg-btn' + (s.fontSize === fs ? ' active' : '') + '" data-fs="' + fs + '">' + names[fs] + '</button>';
      }).join('') + '</div></div>' +

      '<div class="drawer-group"><div class="g-title">🔊 音效 SOUND</div>' +
      '<div class="drawer-row"><span>点击 / 点赞音效</span><span class="switch' + (s.audio ? ' on' : '') + '" data-key="audio"></span></div>' +
      '<div class="drawer-row"><span>音量</span><input type="range" class="nova-range" id="audio-vol" min="0" max="1" step="0.05" value="' + s.audioVol + '"></div></div>' +

      '<div class="drawer-group"><div class="g-title">🛡️ 权限控制 PERMISSION</div>' +
      '<div class="drawer-row"><span>允许复制页面文本</span><span class="switch' + (s.allowCopy ? ' on' : '') + '" data-key="allowCopy"></span></div>' +
      '<div class="drawer-row"><span>允许图片另存为</span><span class="switch' + (s.allowImgSave ? ' on' : '') + '" data-key="allowImgSave"></span></div></div>' +

      '<div class="drawer-group"><div class="g-title">🧹 数据 DATA</div>' +
      '<button class="btn btn-danger" style="width:100%" id="reset-all">清空全部本地数据并重置</button>' +
      '<p style="font-size:.7rem;color:var(--text-dim);margin-top:8px">所有数据仅保存在你本地浏览器中，不会上传到任何服务器。</p></div>';
  }
})(window);
