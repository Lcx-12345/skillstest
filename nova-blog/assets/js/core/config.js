/* ============================================================
   NOVA BLOG - 全局配置 (core/config.js)
   集中管理存储键名、业务阈值等常量，任何模块不得散落魔法值
   ============================================================ */
(function (w) {
  'use strict';
  w.NB = w.NB || {};

  w.NB.CFG = {
    /* ---------- LocalStorage / SessionStorage 键名表（统一 nb_ 前缀防冲突） ---------- */
    KEY: {
      settings:     'nb_settings',        // 主题/壁纸/字号/音效等用户偏好
      likes:        'nb_likes',           // 已点赞文章 id 集合
      favs:         'nb_favs',            // 已收藏文章 id 集合
      comments:     'nb_comments',        // 用户发表的评论 {文章id: [评论]}
      seedSnap:     'nb_seed_comments',   // 种子评论首次访问快照（保证可删除/稳定）
      messages:     'nb_messages',        // 留言板用户留言
      visits:       'nb_visits',          // 访问统计 {total, today, date}
      views:        'nb_views',           // 浏览量增量 {文章id: 次数}（叠加在种子数据之上）
      reads:        'nb_reads',           // 阅读行为记录 {文章id: {count,last,seconds}}
      lastCommentAt:'nb_last_comment_at', // 上次评论时间戳（防刷屏）
      lastLikeAt:   'nb_last_like_at',    // 上次点赞时间戳（防连点）
      nick:         'nb_nick',            // 记忆用户昵称
      badPaths:     'nb_bad_paths'        // 异常访问路径记录（404 兜底）
    },

    /* ---------- 业务阈值 ---------- */
    pageSize:      6,      // 首页每页文章数
    commentMin:    2,      // 评论最少字数
    commentMax:    500,    // 评论最多字数
    messageMin:    2,      // 留言最少字数
    messageMax:    500,    // 留言最多字数
    nickMax:       20,     // 昵称最大长度
    spamGap:       8000,   // 两次评论/留言最小间隔（毫秒）
    likeGap:       600,    // 两次点赞最小间隔（毫秒）
    searchDebounce:220,    // 搜索输入防抖（毫秒）
    siteStart:     '2022-06-18T09:00:00', // 建站时间（页脚运行天数依据）
    readPersistMs: 10000   // 详情页停留超过该毫秒数才计入有效阅读
  };
})(window);
