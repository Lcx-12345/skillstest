/* ============================================================
   NOVA BLOG - 关于本站页逻辑 (pages/about.js)
   站长档案卡 / 数据速览 / 技术栈 / 特色功能 / 履历时间轴
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, u = NB.u;

  /** 站长档案卡 + 数据速览 */
  function renderProfile() {
    var p = w.NOVA_DATA.profile;
    var s = NB.data.statsSummary();
    u.$('#about-profile').innerHTML =
      '<div class="side-block reveal in" style="padding:26px">' +
      '  <div class="profile-top">' +
      '    <span class="avatar-spin"><img src="' + w.NOVA_IMG('nova-avatar') + '" alt="Nova"></span>' +
      '    <div>' +
      '      <div class="profile-name" style="font-size:22px">' + u.esc(p.name) + '</div>' +
      '      <div class="profile-title" style="font-size:13px">' + u.esc(p.title) + '</div>' +
      '      <div style="margin-top:4px;font-size:13px;color:var(--text2)">「' + u.esc(p.sign) + '」</div>' +
      '    </div>' +
      '  </div>' +
      '  <p class="profile-sign" style="font-size:14px">' + u.esc(p.intro) + '</p>' +
      p.skills.map(function (sk) {
        return '<div class="skill-row reveal"><div class="skill-name"><span>' + u.esc(sk.name) + '</span><span>' + sk.pct + '%</span></div>' +
          '<div class="skill-bar"><i style="--pct:' + sk.pct + '%"></i></div></div>';
      }).join('') +
      '  <div class="social-row">' +
      p.socials.map(function (s2) {
        return '<a class="social-dot" href="' + u.esc(s2.url) + '" target="_blank" rel="noopener" title="' + u.esc(s2.name) + '">' + s2.icon + '</a>';
      }).join('') +
      '  </div>' +
      '</div>';
    // 数据速览大屏
    u.$('#about-stats').innerHTML = [
      ['runDays', '运行天数'], ['articleCount', '文章总数'], ['visitTotal', '累计访问'], ['todayVisitors', '今日访客'],
      ['commentCount', '累计评论'], ['likeCount', '全站点赞'], ['favCount', '收藏总数'], ['messageCount', '访客留言']
    ].map(function (it) {
      return '<div class="stat-cell"><div class="stat-num" data-stat="' + it[0] + '">0</div><div class="stat-label">' + it[1] + '</div></div>';
    }).join('');
    u.$$('[data-stat]', u.$('#about-stats')).forEach(function (cell) {
      NB.fx.countUp(cell, s[cell.getAttribute('data-stat')] || 0, 1300);
    });
  }

  /** 技术栈卡片 */
  function renderStack() {
    var items = [
      ['🧱', 'HTML5 语义化骨架', '全部页面语义标签组织，SEO 友好，可访问性优先。'],
      ['🎨', 'CSS3 现代特性', 'CSS 变量四主题体系、容器化布局、conic 流光、磨砂玻璃。'],
      ['⚡', 'Tailwind CSS v3', '本地化 Play CDN，零构建流程即可使用原子化工具类。'],
      ['📜', '原生 JavaScript', '经典脚本 + NB 全局命名空间，file:// 直开即用。'],
      ['💾', 'LocalStorage / SessionStorage', '点赞、评论、收藏、足迹、主题配置全部本地持久化。'],
      ['🔊', 'WebAudio 音效引擎', '点击 / 点赞 / 提交音效纯代码合成，音量自主可调。'],
      ['🌌', 'Canvas 粒子星云', '视口自适应粒子场 + 平方距离剪枝连线，常年满帧。'],
      ['🖼️', 'SVG 矢量插画引擎', '种子哈希确定性生成科技插画，离线零请求。']
    ];
    u.$('#about-stack').innerHTML = items.map(function (it) {
      return '<div class="feature-card reveal"><div class="fc-icon">' + it[0] + '</div><h3>' + it[1] + '</h3><p>' + it[2] + '</p></div>';
    }).join('');
  }

  /** 网站特色功能卡片 */
  function renderFeatures() {
    var items = [
      ['🌗', '四套主题一键切换', '深空暗黑 / 简约亮色 / 护眼墨绿 / 赛博朋克，偏好自动保存。'],
      ['🖼️', '六款科幻壁纸', '星云 / 极光 / 霓虹 / 矩阵 / 落日 / 网格，一键全局更换。'],
      ['🔍', '四模式复合检索', '标题、正文、标签、作者全匹配，支持简拼与联想下拉。'],
      ['💬', '全功能评论系统', '字数校验、防刷频、楼层展示、滚动加载、本人删除。'],
      ['📊', '数据可视化大屏', '八项全站指标实时 countUp，30 秒自动刷新。'],
      ['🎛️', '个性化阅读器', '字号 / 行距 / 字间距 / 亮度四组档位，阅读进度实时可视。'],
      ['🔔', '音效与微交互', '按压反馈、震动、烟花、波纹，全控件 hover 专属反馈。'],
      ['📴', '离线可用架构', '无后端无数据库，本地打开即完整运行，数据永不离机。']
    ];
    u.$('#about-features').innerHTML = items.map(function (it) {
      return '<div class="feature-card reveal"><div class="fc-icon">' + it[0] + '</div><h3>' + it[1] + '</h3><p>' + it[2] + '</p></div>';
    }).join('');
  }

  /** 站长履历时间轴 */
  function renderCareer() {
    var rows = [
      ['2020.06', '入门前端', '第一次写下 HTML，从此掉进浏览器渲染管线的兔子洞。'],
      ['2021.03', '第一份工作', '加入一家创业公司，负责电商前台，练就 30 秒定位线上问题的本能。'],
      ['2022.06', 'NOVA BLOG 建站', '这座空间站点火升空，第一篇文章是《建站第一课》。'],
      ['2023.11', '深耕工程化', '主导团队 Monorepo 与 CI 提速改造，发布耗时从 25 分钟压到 9 分钟。'],
      ['2025.03', '转向 AI 工程', '把大模型接进研发全流程，开始写 Agent 工作流系列。'],
      ['2026.01', '全站重构 v3', '本站改版为纯前端 Local-first 架构，即你现在看到的版本。']
    ];
    u.$('#about-timeline').innerHTML = rows.map(function (r) {
      return '<div class="tl-month" style="color:var(--accent)">🗓 ' + r[0] + ' · ' + r[1] + '</div>' +
        '<div class="tl-item" style="cursor:default"><span class="tl-title" style="white-space:normal">' + r[2] + '</span></div>';
    }).join('');
  }

  NB.boot('about', function () {
    renderProfile();
    renderStack();
    renderFeatures();
    renderCareer();
  });
})(window);
