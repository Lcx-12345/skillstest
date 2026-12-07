/* ============================================================
   NOVA BLOG - 业务数据层 (core/data.js)
   文章/评论/留言/点赞收藏/访问统计/阅读行为/搜索/设置 全部业务读写
   设计原则：
   - 种子数据（NOVA_DATA）只读；所有用户行为写入 LocalStorage 增量
   - 涉及写操作的接口都带防重复/校验逻辑，返回 {ok, msg} 供 UI 提示
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, CFG = NB.CFG, store = NB.store, u = NB.u;

  /* ---------- 加载 22 篇种子文章（三个分片合并） ---------- */
  var ND = w.NOVA_DATA || {};
  var ALL = [].concat(ND.articles1 || [], ND.articles2 || [], ND.articles3 || []);

  /* ---------- 种子评论：首次构建后快照到本地，之后直接读缓存（离线提速） ---------- */
  var seedCache = null;
  function seedComments() {
    if (seedCache) return seedCache;
    seedCache = store.get(CFG.KEY.seedSnap, null);
    if (!seedCache) {
      seedCache = ND.buildSeedComments ? ND.buildSeedComments(ALL.map(function (a) { return a.id; })) : {};
      store.set(CFG.KEY.seedSnap, seedCache);
    }
    return seedCache;
  }

  /* ---------- 私有读取器 ---------- */
  function readSet(key) { return store.get(key, []); }              // id 数组（点赞/收藏）
  function readMap(key) { return store.get(key, {}); }             // 键值对象
  function userComments() { return readMap(CFG.KEY.comments); }
  function userMessages() { return store.get(CFG.KEY.messages, []); }

  NB.data = {
    /* ================= 文章 ================= */
    /** 全部文章（叠加本地浏览量增量） */
    all: function () {
      var views = readMap(CFG.KEY.views);
      return ALL.map(function (a) {
        return views[a.id] ? Object.assign({}, a, { reads: a.reads + views[a.id] }) : a;
      });
    },
    article: function (id) {
      return this.all().filter(function (a) { return a.id === id; })[0] || null;
    },
    /** 相邻文章（按发布时间排序后的上一篇/下一篇） */
    siblings: function (id) {
      var list = this.all().sort(function (a, b) { return a.publishTime.localeCompare(b.publishTime); });
      var i = list.findIndex(function (a) { return a.id === id; });
      return { prev: i > 0 ? list[i - 1] : null, next: i > -1 && i < list.length - 1 ? list[i + 1] : null };
    },
    /** 关联推荐：标签重叠度加权 + 浏览量热度，取前 n 篇 */
    related: function (article, n) {
      var self = this;
      return this.all()
        .filter(function (a) { return a.id !== article.id; })
        .map(function (a) {
          var overlap = a.tags.filter(function (t) { return article.tags.indexOf(t) > -1; }).length;
          return { a: a, score: overlap * 100 + a.reads / 10000 };
        })
        .filter(function (it) { return it.score >= 100; })               // 至少 1 个标签重叠
        .sort(function (x, y) { return y.score - x.score; })
        .slice(0, n || 3)
        .map(function (it) { return it.a; });
    },
    /** 浏览计数 +1（增量落盘，叠加在种子数据上） */
    addView: function (id) {
      var views = readMap(CFG.KEY.views);
      views[id] = (views[id] || 0) + 1;
      store.set(CFG.KEY.views, views);
    },

    /* ================= 点赞 / 收藏 ================= */
    likedList: function () { return readSet(CFG.KEY.likes); },
    isLiked: function (id) { return this.likedList().indexOf(id) > -1; },
    /** 点赞/取消：返回 {ok, liked, count, msg}；带 600ms 防连点 */
    toggleLike: function (id) {
      var last = store.get(CFG.KEY.lastLikeAt, 0);
      if (Date.now() - last < CFG.likeGap) return { ok: false, msg: '手速太快啦，稍后再试' };
      store.set(CFG.KEY.lastLikeAt, Date.now());
      var likes = this.likedList(), i = likes.indexOf(id), liked;
      if (i > -1) { likes.splice(i, 1); liked = false; } else { likes.push(id); liked = true; }
      store.set(CFG.KEY.likes, likes);
      return { ok: true, liked: liked, count: this.article(id).likes + likes.length };
    },
    favList: function () { return readSet(CFG.KEY.favs); },
    isFav: function (id) { return this.favList().indexOf(id) > -1; },
    toggleFav: function (id) {
      var favs = this.favList(), i = favs.indexOf(id), faved;
      if (i > -1) { favs.splice(i, 1); faved = false; } else { favs.unshift(id); faved = true; }
      store.set(CFG.KEY.favs, favs);
      return { ok: true, faved: faved };
    },
    /** 收藏页数据：按收藏先后顺序返回文章对象 */
    favArticles: function () {
      var self = this;
      return this.favList().map(function (id) { return self.article(id); }).filter(Boolean);
    },

    /* ================= 评论（文章级） ================= */
    comments: function (articleId) {
      var seed = seedComments()[articleId] || [];
      var mine = userComments()[articleId] || [];
      // 合并排序：按时间升序（楼层数自增）
      return seed.concat(mine).sort(function (a, b) { return a.time.localeCompare(b.time); });
    },
    commentsCount: function (articleId) { return this.comments(articleId).length; },
    /** 发布评论：校验字数与防刷间隔，返回 {ok, msg} */
    addComment: function (articleId, nick, content) {
      nick = (nick || '').trim(); content = (content || '').trim();
      if (!nick) return { ok: false, msg: '昵称不能为空，请先填写昵称' };
      if (nick.length > CFG.nickMax) return { ok: false, msg: '昵称最长 ' + CFG.nickMax + ' 个字符' };
      if (content.length < CFG.commentMin) return { ok: false, msg: '评论至少 ' + CFG.commentMin + ' 个字' };
      if (content.length > CFG.commentMax) return { ok: false, msg: '评论最多 ' + CFG.commentMax + ' 个字' };
      if (/^\s*$/.test(content)) return { ok: false, msg: '评论不能是纯空白字符' };
      var last = store.get(CFG.KEY.lastCommentAt, 0);
      if (Date.now() - last < CFG.spamGap) return { ok: false, msg: '操作过于频繁，请休息 ' + Math.ceil((CFG.spamGap - (Date.now() - last)) / 1000) + ' 秒后再试' };
      store.set(CFG.KEY.lastCommentAt, Date.now());
      store.set(CFG.KEY.nick, nick); // 记忆昵称，下次自动填充
      var map = userComments();
      map[articleId] = map[articleId] || [];
      map[articleId].push({
        id: articleId + '-u' + Date.now(),
        nick: nick, content: content,
        time: u.fmtDate(Date.now()),
        mine: true
      });
      store.set(CFG.KEY.comments, map);
      return { ok: true };
    },
    /** 删除评论：仅允许删除本人（mine 标记）发布的 */
    removeComment: function (articleId, cid) {
      var map = userComments();
      var list = (map[articleId] || []).filter(function (c) { return c.id === cid && c.mine; });
      if (!list.length) return { ok: false, msg: '只能删除自己发表的评论' };
      map[articleId] = (map[articleId] || []).filter(function (c) { return c.id !== cid; });
      store.set(CFG.KEY.comments, map);
      return { ok: true };
    },
    /** 全站评论总数（种子 + 用户） */
    allCommentsCount: function () {
      var seed = seedComments(), total = 0, k;
      for (k in seed) total += seed[k].length;
      for (k in userComments()) total += userComments()[k].length;
      return total;
    },

    /* ================= 留言板（全站级） ================= */
    messages: function () {
      var seed = (ND.messages || []).slice();
      return seed.concat(userMessages()).sort(function (a, b) { return b.time.localeCompare(a.time); });
    },
    /** 发布留言：校验 + 防刷，返回 {ok, msg} */
    addMessage: function (nick, content) {
      nick = (nick || '').trim(); content = (content || '').trim();
      if (!nick) return { ok: false, msg: '昵称不能为空' };
      if (nick.length > CFG.nickMax) return { ok: false, msg: '昵称最长 ' + CFG.nickMax + ' 个字符' };
      if (content.length < CFG.messageMin) return { ok: false, msg: '留言至少 ' + CFG.messageMin + ' 个字' };
      if (content.length > CFG.messageMax) return { ok: false, msg: '留言最多 ' + CFG.messageMax + ' 个字' };
      var last = store.get(CFG.KEY.lastCommentAt, 0);
      if (Date.now() - last < CFG.spamGap) return { ok: false, msg: '留言太频繁啦，休息 ' + Math.ceil((CFG.spamGap - (Date.now() - last)) / 1000) + ' 秒再来' };
      store.set(CFG.KEY.lastCommentAt, Date.now());
      store.set(CFG.KEY.nick, nick);
      var list = userMessages();
      list.push({ id: 'mu' + Date.now(), nick: nick, content: content, time: u.fmtDate(Date.now()), mine: true });
      store.set(CFG.KEY.messages, list);
      return { ok: true };
    },
    removeMessage: function (id) {
      var list = userMessages().filter(function (m) { return m.id !== id; });
      store.set(CFG.KEY.messages, list);
      return { ok: true };
    },

    /* ================= 访问统计 ================= */
    visits: function () {
      return store.get(CFG.KEY.visits, { total: 0, today: 0, date: u.fmtDate(Date.now(), 'YYYY-MM-DD') });
    },
    /** 记录一次访问：同一会话（标签页）只计一次，刷新不重复累加 */
    trackVisit: function () {
      var v = this.visits();
      var today = u.fmtDate(Date.now(), 'YYYY-MM-DD');
      if (today !== v.date) { v.date = today; v.today = 0; } // 跨天清零
      if (!store.session('nb_visit_flag')) {
        store.session('nb_visit_flag', 1);
        v.total += 1; v.today += 1;
        store.set(CFG.KEY.visits, v);
      }
      return v;
    },
    /** 建站天数（页脚 + 统计大屏） */
    runDays: function () {
      return Math.max(1, Math.ceil((Date.now() - new Date(CFG.siteStart).getTime()) / 86400e3));
    },

    /* ================= 阅读行为（轨迹 + 偏好） ================= */
    recordRead: function (id, seconds) {
      var r = store.get(CFG.KEY.reads, {}), rec = r[id] || { count: 0, last: '', seconds: 0 };
      rec.count += 1; rec.last = u.fmtDate(Date.now()); rec.seconds += Math.max(0, seconds | 0);
      r[id] = rec; store.set(CFG.KEY.reads, r);
    },
    readInfo: function (id) { return store.get(CFG.KEY.reads, {})[id] || null; },
    /** 最近浏览列表（侧栏"近期热门浏览"） */
    recentReads: function (n) {
      var r = store.get(CFG.KEY.reads, {}), self = this;
      return Object.keys(r)
        .sort(function (a, b) { return (r[b].last || '').localeCompare(r[a].last || ''); })
        .slice(0, n || 5)
        .map(function (id) { var a = self.article(id); return a ? { a: a, info: r[id] } : null; })
        .filter(Boolean);
    },
    /** 偏好推荐：常读文章的标签加权计分 */
    prefArticles: function (n) {
      var r = store.get(CFG.KEY.reads, {}), self = this, score = {};
      Object.keys(r).forEach(function (id) {
        var a = self.article(id); if (!a) return;
        a.tags.forEach(function (t) { score[t] = (score[t] || 0) + (r[id].count || 1); });
      });
      var hot = Object.keys(score).sort(function (x, y) { return score[y] - score[x]; });
      return this.all()
        .filter(function (a) { return !r[a.id]; }) // 未读过的优先推送
        .map(function (a) { return { a: a, s: a.tags.reduce(function (acc, t) { return acc + (score[t] || 0); }, 0) + a.likes / 1000 }; })
        .sort(function (x, y) { return y.s - x.s; })
        .slice(0, n || 3)
        .map(function (it) { return it.a; });
    },

    /* ================= 统计聚合（数据大屏） ================= */
    statsSummary: function () {
      var all = this.all(), self = this;
      var readCount = 0, r = store.get(CFG.KEY.reads, {});
      Object.keys(r).forEach(function (k) { readCount += r[k].count; });
      var v = this.visits();
      return {
        articleCount: all.length,
        readCount: all.reduce(function (s, a) { return s + a.reads; }, 0),
        commentCount: this.allCommentsCount(),
        likeCount: all.reduce(function (s, a) { return s + a.likes; }, 0) + this.likedList().length,
        favCount: all.reduce(function (s, a) { return s + a.favs; }, 0) + this.favList().length,
        visitTotal: v.total,
        todayVisitors: v.today,
        runDays: this.runDays(),
        messageCount: this.messages().length
      };
    },

    /* ================= 标签 / 分类 / 归档 ================= */
    /** 标签热度表：[{tag, count}] 按数量降序 */
    tagStats: function () {
      var map = {};
      this.all().forEach(function (a) {
        (a.tags || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; });
      });
      return Object.keys(map).map(function (t) { return { tag: t, count: map[t] }; })
        .sort(function (a, b) { return b.count - a.count; });
    },
    /** 分类统计：[{category, count}] */
    categories: function () {
      var map = {};
      this.all().forEach(function (a) { map[a.category] = (map[a.category] || 0) + 1; });
      return Object.keys(map).map(function (c) { return { category: c, count: map[c] }; })
        .sort(function (a, b) { return b.count - a.count; });
    },
    /** 归档结构：{ '2025': { '01': [articles...] } } 年→月→文章（月内按时间降序） */
    archive: function () {
      var tree = {};
      this.all().forEach(function (a) {
        var y = a.publishTime.slice(0, 4), m = a.publishTime.slice(5, 7);
        (tree[y] = tree[y] || {})[m] = (tree[y][m] || []).concat(a);
      });
      Object.keys(tree).forEach(function (y) {
        Object.keys(tree[y]).forEach(function (m) {
          tree[y][m].sort(function (a, b) { return b.publishTime.localeCompare(a.publishTime); });
        });
      });
      return tree;
    },

    /* ================= 搜索 ================= */
    /**
     * 多模式搜索
     * @param kw  关键词
     * @param mode auto(默认，先精准后模糊再简拼) | exact(仅标题精准) | fuzzy(全字段模糊) | abbr(仅简拼)
     */
    search: function (kw, mode) {
      kw = (kw || '').trim();
      if (!kw) return [];
      var u2 = NB.u, pool = this.all();
      if (mode === 'exact')   return pool.filter(function (a) { return a.title.toLowerCase().indexOf(kw.toLowerCase()) > -1; });
      if (mode === 'abbr')    return pool.filter(function (a) { return a.abbr && a.abbr.toLowerCase().indexOf(kw.toLowerCase()) > -1; });
      if (mode === 'fuzzy')   return pool.filter(function (a) { return u2.matchArticle(a, kw); });
      // auto：标题命中 > 标签/作者命中 > 简拼命中，按优先级聚合
      var byTitle = pool.filter(function (a) { return u2.matchText(a.title, kw); });
      var byMeta  = pool.filter(function (a) {
        return byTitle.indexOf(a) === -1 && (u2.matchText(a.excerpt, kw) || u2.matchText(a.author, kw) ||
          a.tags.some(function (t) { return u2.matchText(t, kw); }));
      });
      var byAbbr  = pool.filter(function (a) { return byTitle.indexOf(a) === -1 && byMeta.indexOf(a) === -1 && a.abbr && u2.matchText(a.abbr, kw); });
      return byTitle.concat(byMeta, byAbbr);
    },

    /* ================= 用户设置 ================= */
    /** 默认设置：所有键必须在此登记，读取才有兜底值 */
    DEFAULT_SET: {
      theme: 'dark',        // dark | light | green | cyber
      wallpaper: 'nebula',  // 壁纸 id（articles3.js wallpapers 表）
      fontSize: 100,        // 全局字号百分比
      audio: true,          // 音效开关
      audioVol: 60,         // 音效音量 0~100
      allowCopy: true,      // 允许复制文本
      allowImgSave: true,   // 允许保存图片
      readerFs: 100,        // 详情页正文字号
      readerLh: 190,        // 行间距（百分比 /100）
      readerLs: 0,          // 字间距 px
      readerDim: 0,         // 背景暗化程度 0~38
      nick: ''              // 记忆的昵称
    },
    settings: function () {
      return Object.assign({}, this.DEFAULT_SET, store.get(CFG.KEY.settings, {}));
    },
    /** 局部更新设置：setSetting({theme:'cyber'}) */
    setSetting: function (patch) {
      var s = Object.assign(this.settings(), patch);
      store.set(CFG.KEY.settings, s);
      return s;
    }
  };
})(window);
