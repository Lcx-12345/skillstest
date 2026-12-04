/* ============================================================
   NOVA BLOG - 关于本站页逻辑 (pages/about.js)
   站长档案 / 数据速览 / 技术栈 / 特色功能 / 履历时间轴
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  NB.boot('about', function () {
    var p = w.NOVA_DATA.profile;
    u.$('#about-motto').textContent = '「' + p.motto + '」';

    // 社交跳转
    u.$('#about-socials').innerHTML = p.socials.map(function (so) {
      return '<a class="btn btn-sm" href="' + so.url + '" target="_blank" rel="noopener">' + so.icon + ' ' + u.esc(so.name) + '</a>';
    }).join('');

    // 数据速览（复用统计大屏样式）
    var st = NB.data.statsSummary();
    var cells = [
      ['运行天数', st.runDays, '🛰️'],
      ['文章总数', st.articleCount, '📚'],
      ['累计访问', st.visits, '👥'],
      ['评论留言', st.commentCount + st.favCount, '💬']
    ];
    u.$('#about-stats').innerHTML = cells.map(function (c, i) {
      return '<div class="stat-cell"><span class="st-ico">' + c[2] + '</span>' +
        '<div class="st-num" id="ab-' + i + '">0</div><div class="st-lab">' + c[0] + '</div></div>';
    }).join('');
    cells.forEach(function (c, i) { NB.fx.countUp(u.$('#ab-' + i), c[1], 1000 + i * 100); });

    // 技术栈卡片
    var techs = [
      ['HTML5', '语义化结构与无障碍基线'],
      ['CSS3', '变量主题 / 磨砂玻璃 / 全息动效'],
      ['Tailwind CSS v3', '本地化运行时，原子化布局'],
      ['原生 JavaScript', '零框架依赖，模块化工程组织'],
      ['LocalStorage', '全站数据本地持久化方案'],
      ['Canvas', '粒子星云背景实时渲染']
    ];
    u.$('#about-tech').innerHTML = techs.map(function (t) {
      return '<div class="tech-card" style="padding:16px"><b style="color:var(--accent);font-size:.95rem">' + t[0] + '</b>' +
        '<div style="font-size:.76rem;color:var(--text-dim);margin-top:6px">' + t[1] + '</div></div>';
    }).join('');

    // 特色功能
    var feats = [
      ['🎨', '四套主题系统', '深空暗黑 / 简约亮色 / 护眼墨绿 / 赛博朋克，一键切换自动记忆'],
      ['🌌', '粒子星云引擎', 'Canvas 驱动的引力场粒子 + 流光星轨 + 流动光带'],
      ['🔍', '多维复合搜索', '标题 / 正文 / 标签 / 作者，精准模糊简拼三种模式'],
      ['📖', '沉浸式阅读器', '字号行距亮度可调，自动目录 + 阅读进度实时追踪'],
      ['💾', '本地持久化', '点赞评论收藏浏览记录全部离线保存，永不丢失'],
      ['🛡️', '权限与防刷', '复制/图片保存权限开关，防重复点赞与恶意刷屏'],
      ['📊', '实时数据大屏', '运行天数、访问人次、互动数据动态刷新'],
      ['🔊', '合成音效', 'WebAudio 现场合成，无音频文件依赖，音量可调']
    ];
    u.$('#about-features').innerHTML = feats.map(function (f) {
      return '<div class="tech-card feature-card"><div class="fc-ico">' + f[0] + '</div>' +
        '<h4>' + f[1] + '</h4><p>' + f[2] + '</p></div>';
    }).join('');

    // 履历时间轴
    u.$('#about-timeline').innerHTML = p.about.map(function (it) {
      return '<div class="tl-year"><span class="tl-node"></span>' +
        '<h3 style="font-size:1.1rem"><span class="grad-text">' + it.year + '</span> · ' + u.esc(it.title) + '</h3>' +
        '<p class="text-sub" style="font-size:.86rem">' + u.esc(it.desc) + '</p></div>';
    }).join('');
    NB.fx.rescan();
  });
})(window);
