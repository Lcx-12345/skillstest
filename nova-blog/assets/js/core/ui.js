/* ============================================================
   NOVA BLOG - UI 反馈层 (core/ui.js)
   Toast 提示 / 确认弹窗 / 图片全屏预览(缩放拖拽) / 复制反馈 / 设置抽屉
   全部容器按需动态创建，样式定义在 effects.css
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /* ---------- Toast 容器（懒创建，固定右上角） ---------- */
  function toastBox() {
    var box = u.$('#toast-box');
    if (!box) {
      box = u.el('div', { id: 'toast-box' });
      document.body.appendChild(box);
    }
    return box;
  }

  var ICONS = { success: '✅', error: '❌', warn: '⚠️', info: '💫' };

  NB.ui = {
    /** 轻提示：toast('已复制', 'success')，2.6s 自动消失 */
    toast: function (msg, type) {
      var box = toastBox();
      var item = u.el('div', { class: 'toast-item t-' + (type || 'info'), html: '<span class="t-icon">' + (ICONS[type] || ICONS.info) + '</span><span>' + u.esc(msg) + '</span>' });
      box.appendChild(item);
      // 入场：下一帧加 in 类触发 CSS 过渡
      requestAnimationFrame(function () { item.classList.add('in'); });
      setTimeout(function () {
        item.classList.remove('in');
        setTimeout(function () { item.remove(); }, 320); // 等退场动画结束再移除节点
      }, 2600);
    },

    /** 确认弹窗：NB.ui.confirm({title,text,okText}).then(yes => ...) 返回 Promise<boolean> */
    confirm: function (opts) {
      opts = opts || {};
      return new Promise(function (resolve) {
        var mask = u.el('div', { class: 'modal-mask' });
        mask.innerHTML =
          '<div class="modal-box glass">' +
          '  <div class="modal-icon">' + (opts.icon || '❓') + '</div>' +
          '  <div class="modal-title">' + u.esc(opts.title || '确认操作') + '</div>' +
          '  <div class="modal-text">' + u.esc(opts.text || '') + '</div>' +
          '  <div class="modal-ops">' +
          '    <button class="btn btn-ghost" data-act="no">' + u.esc(opts.cancelText || '取消') + '</button>' +
          '    <button class="btn btn-primary" data-act="yes">' + u.esc(opts.okText || '确定') + '</button>' +
          '  </div>' +
          '</div>';
        document.body.appendChild(mask);
        requestAnimationFrame(function () { mask.classList.add('in'); });
        function done(yes) {
          mask.classList.remove('in');
          setTimeout(function () { mask.remove(); }, 250);
          NB.audio.play(yes ? 'toggle' : 'click');
          resolve(yes);
        }
        mask.addEventListener('click', function (e) {
          if (e.target === mask) done(false);                       // 点遮罩取消
          var btn = e.target.closest('[data-act]');
          if (btn) done(btn.getAttribute('data-act') === 'yes');
        });
      });
    },

    /** 图片全屏预览：滚轮缩放(1~4x) + 拖拽平移，Esc/遮罩/按钮关闭 */
    previewImage: function (src, alt) {
      var old = u.$('#img-preview');
      if (old) old.remove();
      var box = u.el('div', { id: 'img-preview' });
      box.innerHTML =
        '<div class="ip-tools"><span class="ip-hint">滚轮缩放 · 拖拽平移 · Esc 关闭</span><button class="ip-close">✕</button></div>' +
        '<div class="ip-stage"><img class="ip-img" alt="' + u.esc(alt || '') + '"></div>';
      document.body.appendChild(box);
      var img = u.$('.ip-img', box), stage = u.$('.ip-stage', box);
      img.src = src;
      requestAnimationFrame(function () { box.classList.add('in'); });

      var scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0;
      function apply() { img.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'; }
      // 滚轮缩放：以 1.15 为步进倍率
      box.addEventListener('wheel', function (e) {
        e.preventDefault();
        scale = Math.min(4, Math.max(1, scale * (e.deltaY < 0 ? 1.15 : 0.87)));
        if (scale === 1) { tx = 0; ty = 0; } // 缩回原尺寸时复位平移
        apply();
      }, { passive: false });
      // 拖拽平移
      stage.addEventListener('pointerdown', function (e) {
        dragging = true; sx = e.clientX - tx; sy = e.clientY - ty;
        stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        tx = e.clientX - sx; ty = e.clientY - sy;
        apply();
      });
      stage.addEventListener('pointerup', function () { dragging = false; });

      function close() { box.classList.remove('in'); setTimeout(function () { box.remove(); }, 250); document.removeEventListener('keydown', onKey); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      u.$('.ip-close', box).onclick = close;
      box.addEventListener('click', function (e) { if (e.target === box || e.target === stage) close(); });
      NB.audio.play('whoosh');
    },

    /** 一键复制 + 成功 toast（全站统一入口） */
    copy: function (text, tip) {
      u.copyText(text).then(function () {
        NB.ui.toast(tip || '已复制到剪贴板', 'success');
        NB.audio.play('submit');
      });
    },

    /* ================= 设置抽屉（主题/壁纸/字号/音效/权限/重置） ================= */
    openSettings: function () {
      var old = u.$('#settings-drawer');
      if (old) { old.remove(); }
      var drawer = u.el('div', { id: 'settings-drawer' });
      drawer.innerHTML = '<div class="sd-mask"></div><div class="sd-panel glass"></div>';
      document.body.appendChild(drawer);
      this.buildDrawer(u.$('.sd-panel', drawer));
      requestAnimationFrame(function () { drawer.classList.add('in'); });
      // 遮罩点击关闭
      u.$('.sd-mask', drawer).addEventListener('click', this.closeSettings);
      NB.audio.play('whoosh');
    },
    closeSettings: function () {
      var drawer = u.$('#settings-drawer');
      if (!drawer) return;
      drawer.classList.remove('in');
      setTimeout(function () { drawer.remove(); }, 300);
    },

    /** 渲染抽屉内容：每次打开重建以反映最新设置 */
    buildDrawer: function (panel) {
      var s = NB.data.settings();
      var self = this;
      var html = '';

      // 标题
      html += '<div class="sd-head"><span class="sd-title">⚙️ 个性化设置</span><button class="sd-close" id="sd-close">✕</button></div>';

      // 1) 主题四宫格
      html += '<div class="sd-sec"><div class="sd-label">🎨 主题风格</div><div class="sd-grid">';
      NB.theme.THEMES.forEach(function (t) {
        html += '<button class="sd-theme' + (s.theme === t.id ? ' active' : '') + '" data-theme="' + t.id + '">' +
          '<span class="sd-theme-icon">' + t.icon + '</span><span>' + t.name + '</span></button>';
      });
      html += '</div></div>';

      // 2) 壁纸选择
      html += '<div class="sd-sec"><div class="sd-label">🖼️ 页面壁纸</div><div class="wall-grid">';
      (w.NOVA_DATA.wallpapers || []).forEach(function (wp) {
        html += '<button class="wall-item' + (s.wallpaper === wp.id ? ' active' : '') + '" data-wall="' + wp.id + '" ' +
          'style="background:' + wp.css + ';background-size:' + (wp.size || 'cover') + '" title="' + u.esc(wp.name) + '"></button>';
      });
      html += '</div></div>';

      // 3) 全局字号
      html += '<div class="sd-sec"><div class="sd-label">🔠 全局字号 <em class="sd-val">' + s.fontSize + '%</em></div>' +
        '<input type="range" class="sd-range" id="sd-font" min="80" max="140" step="10" value="' + s.fontSize + '"></div>';

      // 4) 音效开关 + 音量
      html += '<div class="sd-sec"><div class="sd-row"><span class="sd-label">🔊 交互音效</span>' +
        '<button class="switch' + (s.audio ? ' on' : '') + '" id="sd-audio"><i></i></button></div>' +
        '<div class="sd-row"><span class="sd-label">🎚️ 音量 <em class="sd-val" id="sd-vol-val">' + s.audioVol + '%</em></span></div>' +
        '<input type="range" class="sd-range" id="sd-vol" min="0" max="100" step="10" value="' + s.audioVol + '"></div>';

      // 5) 权限开关
      html += '<div class="sd-sec"><div class="sd-row"><span class="sd-label">📋 允许复制文本</span>' +
        '<button class="switch' + (s.allowCopy ? ' on' : '') + '" id="sd-copy"><i></i></button></div>' +
        '<div class="sd-row"><span class="sd-label">💾 允许保存图片</span>' +
        '<button class="switch' + (s.allowImgSave ? ' on' : '') + '" id="sd-imgsave"><i></i></button></div></div>';

      // 6) 重置
      html += '<div class="sd-sec"><button class="btn btn-danger" id="sd-reset" style="width:100%">🗑️ 重置全部本地数据</button></div>';

      panel.innerHTML = html;

      /* ---------- 交互绑定 ---------- */
      u.$('#sd-close', panel).onclick = function () { self.closeSettings(); };
      // 主题
      u.$$('.sd-theme', panel).forEach(function (btn) {
        btn.onclick = function () {
          NB.theme.set(btn.getAttribute('data-theme'));
          NB.audio.play('toggle');
          self.openSettings(); // 重建以刷新选中态
        };
      });
      // 壁纸
      u.$$('.wall-item', panel).forEach(function (btn) {
        btn.onclick = function () {
          NB.theme.setWall(btn.getAttribute('data-wall'));
          NB.ui.toast('壁纸已更换', 'success');
          NB.audio.play('toggle');
          self.openSettings();
        };
      });
      // 字号滑杆
      u.$('#sd-font', panel).oninput = function (e) {
        NB.theme.setFontSize(Number(e.target.value));
        var em = panel.querySelector('.sd-val'); if (em) em.textContent = e.target.value + '%';
      };
      // 音效开关
      u.$('#sd-audio', panel).onclick = function () {
        var v = !NB.data.settings().audio;
        NB.data.setSetting({ audio: v });
        this.classList.toggle('on', v);
        if (v) NB.audio.play('toggle');
      };
      // 音量
      u.$('#sd-vol', panel).oninput = function (e) {
        NB.data.setSetting({ audioVol: Number(e.target.value) });
        var em = u.$('#sd-vol-val', panel); if (em) em.textContent = e.target.value + '%';
        NB.audio.play('click'); // 实时试听
      };
      // 权限开关
      u.$('#sd-copy', panel).onclick = function () {
        var v = !NB.data.settings().allowCopy;
        NB.data.setSetting({ allowCopy: v });
        this.classList.toggle('on', v);
        NB.ui.toast(v ? '已允许复制页面文本' : '已禁止复制页面文本', 'info');
      };
      u.$('#sd-imgsave', panel).onclick = function () {
        var v = !NB.data.settings().allowImgSave;
        NB.data.setSetting({ allowImgSave: v });
        this.classList.toggle('on', v);
        NB.ui.toast(v ? '已允许保存图片' : '已禁止保存图片', 'info');
      };
      // 重置数据
      u.$('#sd-reset', panel).onclick = function () {
        NB.ui.confirm({ title: '重置数据', icon: '🗑️', text: '将清空点赞、收藏、评论、留言、设置等全部本地数据，确定吗？', okText: '清空' })
          .then(function (yes) {
            if (!yes) return;
            NB.store.clearAll();
            location.href = 'index.html';
          });
      };
    }
  };
})(window);
