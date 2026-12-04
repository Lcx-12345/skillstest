/* ============================================================
   NOVA BLOG - 数据服务层 (data.js)
   文章聚合 / 点赞收藏 / 评论留言 / 访问统计 / 阅读行为 / 偏好设置
   所有可变数据均持久化到 LocalStorage，刷新与关浏览器不丢失
   ============================================================ */
(function (w) {
  'use strict';
  var NB = w.NB, store = NB.store, CFG = NB.CFG, u = NB.u;
  var DATA = w.NOVA_DATA || {};

  /** 全部文章合并内存数组（三段数据文件拼合） */
  var ALL = [].concat(DATA.articles1 || [], DATA.articles2 || [], DATA.articles3 || []);

  /* ---------- 元数据叠加层：浏览/点赞/收藏计数（本地增量持久化） ---------- */
  function meta() { return store.get(CFG.KEY.visits + '_meta', {}); }
  function saveMeta(m) { store.set(CFG.KEY.visits + '_meta', m); }
  function mOf(id) {
    var m = meta();
    return m[id] || { views: 0, likes: 0, favorites: 0 };
  }
  function bumpMeta(id, field, delta) {
    var m = meta();
    m[id] = m[id] || { views: 0, likes: 0, favorites: 0 };
    m[id][field] = Math.max(0, (m[id][field] || 0) + delta);
    saveMeta(m);
  }

  /** 带本地增量的文章对象副本（不污染原始数据） */
  function decorated(a) {
    var m = mOf(a.id);
    return Object.assign({}, a, {
      views: a.views + (m.views || 0),
      likes: a.likes + (m.likes || 0),
      favorites: a.favorites + (m.favorites || 0)
    });
  }

  /* ---------- 偏好设置（主题/壁纸/音效/权限/阅读参数） ---------- */
  var DEFAULT_SET = {
    theme: 'dark',            // dark | light | green | cyber
    wallpaper: 'none',        // 壁纸 id
    fontSize: 'normal',       // 全站字体 small | normal | large
    audio: true, audioVol: 0.5,
    allowCopy: true, allowImgSave: true,
    readerFs: 100, readerLh: 190, readerLs: 0, readerDim: 0,  // 阅读器：字号%、行距%、字间距px、亮度%
    nick: ''                  // 记住上次填写的评论昵称
  };
  function settings() { return Object.assign({}, DEFAULT_SET, store.get(CFG.KEY.settings, {})); }
  function setSetting(patch) {
    var s = Object.assign(settings(), patch);
    store.set(CFG.KEY.settings, s);
    document.dispatchEvent(new CustomEvent('nb:settings', { detail: s }));
    return s;
  }

  /* ---------- 评论数据：种子快照 + 用户增量，两层合并 ---------- */
  function seedComments() {
    var s = store.get(CFG.KEY.seedComments, null);
    if (s) return s;
    s = DATA.buildSeedComments ? DATA.buildSeedComments(ALL.map(function (a) { return a.id; })) : {};
    store.set(CFG.KEY.seedComments, s);
    return s;
  }
  function userComments() { return store.get(CFG.KEY.comments, {}); }

  NB.data = {
    /* ============ 文章 ============ */
    all: function () { return ALL.map(decorated); },
    article: function (id) {
      var a = ALL.filter(function (x) { return x.id === id; })[0];
      return a ? decorated(a) : null;
    },
    /** 上一篇 / 下一篇（按发布时间排序） */
    siblings: function (id) {
      var list = this.all().sort(function (a, b) { return b.publishTime.localeCompare(a.publishTime); });
      var i = list.findIndex(function (x) { return x.id === id; });
      return { prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null };
    },
    /** 关联推荐：同标签优先，按重叠标签数打分 */
    related: function (a, n) {
      n = n || 3;
      return this.all().filter(function (x) { return x.id !== a.id; })
        .map(function (x) {
          var hit = x.tags.filter(function (t) { return a.tags.indexOf(t) >= 0; }).length;
          return { x: x, score: hit * 10 + (x.category === a.category ? 4 : 0) };
        })
        .filter(function (o) { return o.score > 0; })
        .sort(function (p, q) { return q.score - p.score || q.x.views - p.x.views; })
        .slice(0, n).map(function (o) { return o.x; });
    },
    /** 浏览计数 +1（每次进入详情页调用一次） */
    addView: function (id) { bumpMeta(id, 'views', 1); },

    /* ============ 点赞 / 收藏 ============ */
    likedList: function () { return store.get(CFG.KEY.likes, []); },
    favList: function () { return store.get(CFG.KEY.favs, []); },
    isLiked: function (id) { return this.likedList().indexOf(id) >= 0; },
    isFav: function (id) { return this.favList().indexOf(id) >= 0; },
    /** 点赞切换：带防抖间隔防连点，双向操作 */
    toggleLike: function (id) {
      var list = this.likedList(), i = list.indexOf(id), now = Date.now(), last = store.get(CFG.KEY.lastLikeAt, 0);
      if (now - last < CFG.likeGap) return null;             // 触发防刷限流
      store.set(CFG.KEY.lastLikeAt, now);
      if (i >= 0) { list.splice(i, 1); bumpMeta(id, 'likes', -1); store.set(CFG.KEY.likes, list); return false; }
      list.push(id); bumpMeta(id, 'likes', 1); store.set(CFG.KEY.likes, list); return true;
    },
    toggleFav: function (id) {
      var list = this.favList(), i = list.indexOf(id);
      if (i >= 0) { list.splice(i, 1); bumpMeta(id, 'favorites', -1); store.set(CFG.KEY.favs, list); return false; }
      list.push(id); bumpMeta(id, 'favorites', 1); store.set(CFG.KEY.favs, list); return true;
    },
    removeFav: function (id) { return this.toggleFav(id) === false; },
    favArticles: function () {
      var favs = this.favList();
      return this.all().filter(function (a) { return favs.indexOf(a.id) >= 0; });
    },

    /* ============ 评论系统 ============ */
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
      var map = userComments();
      map[articleId] = map[articleId] || [];
      map[articleId].push({
        id: articleId + '-u' + Date.now(),
        nick: nick, content: content,
        time: u.fmtDate(Date.now()),
        mine: true
      });
      store.set(CFG.KEY.comments, map);
      if (nick !== settings().nick) setSetting({ nick: nick });
      return { ok: true };
    },
    /** 删除评论：仅允许删除本人（mine）发布的 */
    removeComment: function (articleId, cid) {
      var map = userComments();
      if (!map[articleId]) return false;
      var i = map[articleId].findIndex(function (c) { return c.id === cid; });
      if (i < 0) return false;
      map[articleId].splice(i, 1);
      store.set(CFG.KEY.comments, map);
      return true;
    },
    allCommentsCount: function () {
      var s = seedComments(), m = userComments(), n = 0;
      Object.keys(s).forEach(function (k) { n += s[k].length; });
      Object.keys(m).forEach(function (k) { n += m[k].length; });
      return n;
    },

    /* ============ 留言板 ============ */
    messages: function () {
      var seeds = DATA.messages || [];
      var mine = store.get(CFG.KEY.messages, []);
      return seeds.concat(mine).sort(function (a, b) { return a.time.localeCompare(b.time); }).reverse();
    },
    addMessage: function (nick, content) {
      nick = (nick || '').trim(); content = (content || '').trim();
      if (!nick) return { ok: false, msg: '昵称不能为空' };
      if (nick.length > CFG.nickMax) return { ok: false, msg: '昵称最长 ' + CFG.nickMax + ' 个字符' };
      if (content.length < CFG.messageMin) return { ok: false, msg: '留言至少 ' + CFG.messageMin + ' 个字' };
      if (content.length > CFG.messageMax) return { ok: false, msg: '留言最多 ' + CFG.messageMax + ' 个字' };
      var last = store.get(CFG.KEY.lastCommentAt, 0);
      if (Date.now() - last < CFG.spamGap) return { ok: false, msg: '留言太快啦，稍等几秒再发' };
      store.set(CFG.KEY.lastCommentAt, Date.now());
      var list = store.get(CFG.KEY.messages, []);
      list.push({ id: 'mu' + Date.now(), nick: nick, content: content, time: u.fmtDate(Date.now()), mine: true });
      store.set(CFG.KEY.messages, list);
      if (nick !== settings().nick) setSetting({ nick: nick });
      return { ok: true };
    },
    removeMessage: function (id) {
      var list = store.get(CFG.KEY.messages, []);
      var i = list.findIndex(function (m) { return m.id === id; });
      if (i < 0) return false;
      list.splice(i, 1); store.set(CFG.KEY.messages, list); return true;
    },

    /* ============ 访问统计（数据统计大屏） ============ */
    visits: function () {
      var v = store.get(CFG.KEY.visits, { total: 0, today: 0, todayKey: '' });
      var key = u.fmtDate(Date.now(), 'YYYY-MM-DD');
      if (v.todayKey !== key) { v.todayKey = key; v.today = 0; }  // 跨天自动重置
      return v;
    },
    /** 会话级 PV：一次会话只累计一次人次，当日访客按天累计 */
    trackVisit: function () {
      var v = this.visits();
      if (!store.session.get('nb_pv')) {
        v.total += 1; v.today += 1;
        store.set(CFG.KEY.visits, v);
        store.session.set('nb_pv', true);
      }
      return v;
    },
    runDays: function () {
      var start = new Date(CFG.siteStart).getTime();
      return Math.max(1, Math.floor((Date.now() - start) / 86400e3));
    },
    /** 全站统计汇总（首页数据大屏一次取齐） */
    statsSummary: function () {
      var v = this.visits(), all = this.all(), likes = 0, favs = 0, reads = 0;
      all.forEach(function (a) { likes += a.likes; favs += a.favorites; });
      var readsMap = store.get(CFG.KEY.reads, {});
      Object.keys(readsMap).forEach(function (k) { reads += readsMap[k].count || 0; });
      return {
        runDays: this.runDays(),
        visits: v.total,
        todayVisits: v.today,
        articleCount: all.length,
        commentCount: this.allCommentsCount(),
        likeCount: likes,
        favCount: favs,
        readCount: reads
      };
    },

    /* ============ 阅读行为记录（访客轨迹 + 偏好推送） ============ */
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
    /** 按阅读偏好推荐：常读标签加权 */
    prefArticles: function (n) {
      var r = store.get(CFG.KEY.reads, {}), self = this, score = {};
      Object.keys(r).forEach(function (id) {
        var a = self.article(id); if (!a) return;
        a.tags.forEach(function (t) { score[t] = (score[t] || 0) + (r[id].count || 1); });
      });
      return this.all()
        .map(function (a) {
          var s = a.tags.reduce(function (acc, t) { return acc + (score[t] || 0); }, 0);
          return { a: a, s: s };
        })
        .sort(function (x, y) { return y.s - x.s || y.a.views - x.a.views; })
        .slice(0, n || 6).map(function (o) { return o.a; });
    },

    /* ============ 标签 / 分类 / 归档 ============ */
    tagStats: function () {
      var map = {};
      this.all().forEach(function (a) {
        (a.tags || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; });
      });
      return Object.keys(map).map(function (t) { return { tag: t, count: map[t] }; })
        .sort(function (a, b) { return b.count - a.count; });
    },
    categories: function () {
      var map = {};
      this.all().forEach(function (a) { map[a.category] = (map[a.category] || 0) + 1; });
      return Object.keys(map).map(function (c) { return { cat: c, count: map[c] }; })
        .sort(function (a, b) { return b.count - a.count; });
    },
    /** 归档：按年 → 月两级分组 */
    archive: function () {
      var groups = {};
      this.all().sort(function (a, b) { return b.publishTime.localeCompare(a.publishTime); })
        .forEach(function (a) {
          var y = a.publishTime.slice(0, 4), m = a.publishTime.slice(5, 7);
          groups[y] = groups[y] || {};
          groups[y][m] = groups[y][m] || [];
          groups[y][m].push(a);
        });
      return Object.keys(groups).sort().reverse().map(function (y) {
        return { year: y, months: Object.keys(groups[y]).sort().reverse().map(function (m) { return { month: m, items: groups[y][m] }; }), count: Object.keys(groups[y]).reduce(function (n, m) { return n + groups[y][m].length; }, 0) };
      });
    },

    /* ============ 搜索 ============ */
    search: function (kw, mode) {
      kw = (kw || '').trim();
      if (!kw) return [];
      var u2 = u;
      return this.all().filter(function (a) {
        if (mode === 'exact') return a.title.indexOf(kw) >= 0 || a.summary.indexOf(kw) >= 0;
        if (mode === 'fuzzy') {
          var parts = kw.toLowerCase().split(/\s+/).filter(Boolean);
          var hay = (a.title + a.summary + a.author + a.category + (a.tags || []).join('')).toLowerCase();
          return parts.every(function (p) { return hay.indexOf(p) >= 0; });
        }
        if (mode === 'abbr') return !!a.abbr && a.abbr.toLowerCase().indexOf(kw.toLowerCase()) >= 0;
        return u2.matchArticle(a, kw);   // auto：全维度兜底
      });
    },

    /* ============ 设置存取 ============ */
    settings: settings,
    setSetting: setSetting
  };
})(window);
