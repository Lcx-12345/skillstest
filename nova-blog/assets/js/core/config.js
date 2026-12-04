/* ============================================================
   NOVA BLOG - 全局配置 (config.js)
   所有可调参数集中管理，避免魔法数字散落各处
   ============================================================ */
(function (w) {
  'use strict';
  // 全局命名空间：NB (Nova Blog)
  w.NB = w.NB || {};

  w.NB.CFG = {
    name: 'NOVA BLOG',
    tagline: '星际科技风格 · 个人技术博客',
    sign: 'Code the Galaxy · 在代码里仰望星空',
    // 建站时间：用于页脚运行天数与站龄统计
    siteStart: '2022-06-18T09:00:00',
    // 本地存储键名前缀，避免与其它应用冲突
    KEY: {
      settings: 'nb_settings',      // 主题/壁纸/字体/音效/权限等偏好
      likes: 'nb_likes',            // 当前访客点赞过的文章 id 列表
      favs: 'nb_favs',              // 当前访客收藏的文章 id 列表
      comments: 'nb_comments',      // 用户发布的评论 { articleId: [...] }
      seedComments: 'nb_seed_comments', // 种子评论快照（初始化时生成）
      messages: 'nb_messages',      // 留言板留言
      visits: 'nb_visits',          // 访问统计 { total, today, todayKey }
      reads: 'nb_reads',            // 阅读记录 { articleId: {count, last, seconds} }
      lastCommentAt: 'nb_last_comment', // 防刷屏：上次评论时间戳
      lastLikeAt: 'nb_last_like'        // 防刷屏：上次点赞时间戳
    },
    pageSize: 6,               // 首页每页文章数
    commentMin: 2,             // 评论最少字数
    commentMax: 500,           // 评论最多字数
    messageMin: 2,
    messageMax: 300,
    nickMax: 20,               // 昵称长度上限
    spamGap: 8000,             // 两次评论/留言最小间隔（毫秒）
    likeGap: 600,              // 点赞防抖间隔
    particleCount: 90,         // 星空粒子默认数量（按设备自动增减）
    searchDebounce: 220        // 搜索联想防抖
  };
})(window);
