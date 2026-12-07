/* ============================================================
   NOVA BLOG - 模拟数据分片 3/3 (data/articles3.js)
   内容：文章 a016 ~ a022 + 种子评论生成器 + 留言种子
        + 站点档案(profile) + 公告(notices) + 壁纸库(wallpapers)
   说明：
   - buildSeedComments 是确定性生成器：同一篇文章每次生成的评论
     完全一致（哈希驱动伪随机），首次构建后快照进 LocalStorage
   - 所有哈希位移使用 >>>（无符号右移），杜绝符号位干扰
   ============================================================ */
(function (w) {
  'use strict';
  var ND = (w.NOVA_DATA = w.NOVA_DATA || {});

  /* ============================================================
     文章数据 a016 ~ a022
     ============================================================ */
  ND.articles3 = [
    {
      id: "a016", pinned: false,
      title: "Vue 3.6 无虚拟 DOM 模式实测：Vapor Mode 快了多少",
      abbr: "vue 36 wxn dom ms cs vapor mode kdsl",
      category: "前端工程化", tags: ["Vue", "性能优化", "构建工具"],
      author: "Nova",
      publishTime: "2024-11-29 14:00:00", updateTime: "2024-12-07 17:30:00",
      reads: 19540, likes: 1509, favs: 890,
      cover: "linear-gradient(135deg,#10b981,#34d399,#22d3ee)",
      excerpt: "编译时把模板直接编译成原生 DOM 操作，跳过虚拟 DOM 比对。用三个真实组件实测 Vapor Mode 的运行时收益与适用边界。",
      content: [
        { t: "p", x: "Vapor Mode 的思路很朴素：<strong>模板足够静态，编译器完全可以提前算好每一步 DOM 操作</strong>，运行时的 diff 环节整段省略。" },
        { t: "h2", x: "一、编译产物对比" },
        { t: "code", lang: "html", code: "<!-- 模板 -->\n<button @click=\"count++\">点了 {{ count }} 次</button>" },
        { t: "code", lang: "javascript", code: "// Vapor 编译产物（示意）：直接创建节点 + 精确更新\nconst n0 = t0();                       // 创建 button\nconst n1 = child(n0);                  // 文本子节点\nrender(() => setText(n1, '点了 ' + count.value + ' 次')); // 粒度级订阅\non(n0, 'click', () => count.value++);" },
        { t: "h2", x: "二、实测数据（三组组件）" },
        { t: "ol", items: [
          "静态营销页：内存占用降 41%，脚本体积降 35%",
          "中复杂度表单：更新耗时降 28%（信号粒度订阅）",
          "重度动态列表（10k 行）：与虚拟 DOM 基本持平，差 3% 以内"
        ] },
        { t: "h3", x: "适用边界" },
        { t: "p", x: "静态多、交互点位明确的页面收益最大；<em>高度动态、结构不可预测</em>的场景（拖拽画布、虚拟列表）优势有限。Vue 的策略很务实：Vapor 与经典模式可以共存于同一应用。" },
        { t: "ul", items: [
          "组合式 API 在 Vapor 下完全可用，心智模型不变",
          "生态组件库需要标注兼容版本，老库降级到经典模式",
          "SSR 场景收益来自水合开销下降，值得单独压测"
        ] },
        { t: "quote", x: "框架性能的下一次跃迁，不在运行时多聪明，而在编译时多勤快。" },
        { t: "img", seed: "vue-vapor", alt: "Vapor Mode 实测对比" },
        { t: "p", x: "结论：新项目直接开 Vapor，存量项目按页面灰度。React 用户也别急，Compiler 已在追赶同一条路线。" }
      ]
    },
    {
      id: "a017", pinned: false,
      title: "IndexedDB 实战：浏览器里塞下一个离线数据库",
      abbr: "indexeddb szs llq lsx yg lxsb k",
      category: "工具效率", tags: ["IndexedDB", "离线应用", "架构设计"],
      author: "Nova",
      publishTime: "2024-09-14 10:30:00", updateTime: "2024-09-21 15:45:00",
      reads: 11466, likes: 855, favs: 547,
      cover: "linear-gradient(135deg,#8b5cf6,#6366f1,#0ea5e9)",
      excerpt: "LocalStorage 只够存偏好，真正的离线应用需要索引、事务、游标。IndexedDB 从零到封装出小型 ORM 的完整路径。",
      content: [
        { t: "p", x: "当离线数据超过 5MB、需要按条件检索时，LocalStorage 的同步字符串模型就到头了。<strong>IndexedDB 提供索引、事务与游标</strong>，是浏览器内置的真数据库。" },
        { t: "h2", x: "一、核心概念三分钟" },
        { t: "ul", items: [
          "数据库 → 对象仓（表） → 记录（任意结构化克隆数据）",
          "主键 + 索引：索引即查询入口，buildIndex 后按字段直接检索",
          "事务：所有读写必须在事务内完成，只读事务可并发",
          "游标：范围遍历的利器，避免一次性读爆内存"
        ] },
        { t: "h2", x: "二、Promise 化封装：消灭回调金字塔" },
        { t: "code", lang: "javascript", code: "// 把原生 API 包成 Promise，上层业务零回调\nfunction openDB(name, version, upgrade) {\n  return new Promise((resolve, reject) => {\n    const req = indexedDB.open(name, version);\n    req.onupgradeneeded = e => upgrade(e.target.result);\n    req.onsuccess = e => resolve(e.target.result);\n    req.onerror = () => reject(req.error);\n  });\n}\n\nasync function put(store, record) {\n  const db = await dbp;\n  return new Promise((resolve, reject) => {\n    const tx = db.transaction(store, 'readwrite');\n    tx.objectStore(store).put(record);\n    tx.oncomplete = resolve;   // 事务完成才算成功\n    tx.onerror = () => reject(tx.error);\n  });\n}" },
        { t: "h3", x: "缓存策略：LRU 收缩" },
        { t: "p", x: "配额有限（一般 10% 磁盘或 2GB），离线仓要做<em>最近最少使用收缩</em>：记录 lastHit 时间戳，超阈值时游标按该索引从旧到新删除。" },
        { t: "code", lang: "javascript", code: "// 用游标按 lastHit 升序遍历，删除最旧 20%\nconst tx = db.transaction('pages', 'readwrite');\nconst idx = tx.objectStore('pages').index('by_lastHit');\nlet n = Math.floor(await countAll() * 0.2);\nidx.openCursor().onsuccess = e => {\n  const cur = e.target.result;\n  if (!cur || n-- <= 0) return;\n  cur.delete();\n  cur.continue();\n};" },
        { t: "quote", x: "离线能力不是把接口失败吞掉，而是让数据在本地有完整的家。" },
        { t: "img", seed: "indexeddb-orm", alt: "IndexedDB 封装结构" },
        { t: "p", x: "选型建议：偏好配置用 LocalStorage，业务数据用 IndexedDB，会话临时态用 SessionStorage——三层各司其职，别互相越界。" }
      ]
    },
    {
      id: "a018", pinned: false,
      title: "暗色主题的正确打开方式：不只是颜色反转",
      abbr: "as zt dz dq fsh bz s ys fz",
      category: "视觉特效", tags: ["CSS", "动效设计", "浏览器"],
      author: "Nova",
      publishTime: "2024-06-25 20:00:00", updateTime: "2024-07-02 12:10:00",
      reads: 16320, likes: 1310, favs: 792,
      cover: "linear-gradient(135deg,#1e293b,#334155,#0ea5e9)",
      excerpt: "把白色改成黑色只是及格线。层级靠什么表达？阴影在暗底失效怎么办？本站四套主题的设计决策完整公开。",
      content: [
        { t: "p", x: "暗色主题的核心矛盾：<strong>暗底上没有阴影可用</strong>。亮色界面用投影表达层级，暗色界面必须换一套语言——表面明度、描边光、色彩饱和度。" },
        { t: "h2", x: "一、表面明度阶梯" },
        { t: "code", lang: "css", code: "/* 层级 = 明度阶梯，而非阴影强度 */\nhtml[data-theme='dark'] {\n  --bg:      #05070f;  /* 最底层：近黑深空 */\n  --bg2:     #0a0f1e;  /* 区块底 */\n  --panel:   #101830;  /* 卡片面 */\n  --panel2:  #18213f;  /* 悬浮面：越浮越亮 */\n  --text:    #e6edf7;  /* 正文用高明度低饱和，不刺眼 */\n  --accent:  #22d3ee;  /* 电光冰蓝点缀 */\n}" },
        { t: "h3", x: "三条黄金法则" },
        { t: "ol", items: [
          "不用纯黑 #000：过强对比引发光晕效应，深空蓝黑最舒适",
          "正文饱和度压低：品牌色只给交互元素与强调词",
          "发光替代阴影：hover 用 box-shadow + 品牌色光晕表达浮起"
        ] },
        { t: "h2", x: "二、切换要顺滑，不要闪变" },
        { t: "p", x: "粗暴切换会让所有元素同帧跳色。本站做法：切换时给根元素挂 <code>theme-switching</code> 类，全局颜色属性走 500ms 过渡，结束后摘除。" },
        { t: "code", lang: "css", code: ".theme-switching *, .theme-switching *::before, .theme-switching *::after {\n  transition: background-color .45s ease, color .45s ease,\n              border-color .45s ease, box-shadow .45s ease !important;\n}\n/* 另一头：head 内联脚本抢先读 LocalStorage 设主题，杜绝首帧闪白 */" },
        { t: "ul", items: [
          "prefers-color-scheme 作为默认值，用户手动选择后以本地存储优先",
          "图片与插图按主题给两套滤镜：暗色下 brightness(.9)",
          "半透明面板用 color-mix 混合，四套主题一套代码"
        ] },
        { t: "quote", x: "主题不是配色方案，是同一套组件语言在两种光照下的发音。" },
        { t: "img", seed: "dark-theme-layers", alt: "暗色主题明度阶梯" },
        { t: "p", x: "验收清单：截图纯色反差测试、色弱模拟、OLED 真机看拖影——三关都过，才算真正的暗色主题。" }
      ]
    },
    {
      id: "a019", pinned: false,
      title: "Git 提交艺术：commit message 就是团队的沟通货币",
      abbr: "git tj ys commit message js td dt hb",
      category: "工具效率", tags: ["Git", "工程化", "职业成长"],
      author: "Nova",
      publishTime: "2024-04-06 09:15:00", updateTime: "2024-04-13 18:00:00",
      reads: 10125, likes: 788, favs: 456,
      cover: "linear-gradient(135deg,#f97316,#ef4444,#ec4899)",
      excerpt: "半年后的你翻 blame 时，只能靠 commit message 理解历史。Conventional Commits 全流程落地：格式、拆分纪律、changelog 自动化。",
      content: [
        { t: "p", x: "代码评审看当下，commit message 看历史。<strong>一次提交 = 一个完整可回滚的意图</strong>，这是所有规范的原点。" },
        { t: "h2", x: "一、格式：type(scope): subject" },
        { t: "code", lang: "bash", code: "feat(reader): 文章页新增阅读进度环\n\n- 顶部进度条按正文滚动百分比实时更新\n- 阅读设置面板支持字号/行距/亮度调节并持久化\n- 关联 issue #142\n\nBREAKING CHANGE: readerSettings 配置项移除 legacyMode" },
        { t: "h3", x: "类型速查" },
        { t: "ul", items: [
          "feat 新功能 | fix 修缺陷 | perf 性能 | refactor 重构（不改行为）",
          "docs 文档 | style 格式 | test 测试 | chore 杂务 | revert 回滚"
        ] },
        { t: "h2", x: "二、拆分纪律：小而完整" },
        { t: "ol", items: [
          "一次提交只解决一个问题，混入的顺手改动拆出去",
          "提交前 git add -p 逐块审阅，别整文件一把梭",
          "破坏性变更必须在正文写迁移方式，changelog 机器人靠它生成升级指引"
        ] },
        { t: "p", x: "「一个提交聚焦一类改动」不是洁癖：回滚一个混装提交，等于把正确代码一起退回去。" },
        { t: "h2", x: "三、自动化：让机器守规矩" },
        { t: "code", lang: "javascript", code: "// commitlint.config.js —— 不合规范的提交连门都进不了\nmodule.exports = {\n  extends: ['@commitlint/config-conventional'],\n  rules: {\n    'subject-max-length': [2, 'always', 50],\n    'subject-case': [0] // 中文主题放开大小写限制\n  }\n};" },
        { t: "quote", x: "commit message 是写给未来同事的信，而那位同事很可能是三个月后的你。" },
        { t: "img", seed: "git-commit-art", alt: "提交规范流程" },
        { t: "p", x: "搭配 release-please 自动生成 changelog 与版本号，发版从仪式变成流水线。" }
      ]
    },
    {
      id: "a020", pinned: false,
      title: "Prompt 工程方法论：把需求写成机器能执行的合同",
      abbr: "prompt gc fffl bx qq xc jqn zx d ht",
      category: "人工智能", tags: ["AI", "大模型", "职业成长"],
      author: "Nova",
      publishTime: "2023-12-15 14:40:00", updateTime: "2023-12-23 10:20:00",
      reads: 24780, likes: 1893, favs: 1355,
      cover: "linear-gradient(135deg,#22c55e,#84cc16,#facc15)",
      excerpt: "好 Prompt 不是咒语，是合同：背景、目标、约束、交付物、验收标准五要素齐全。附提示词结构模板与十二个反模式。",
      content: [
        { t: "p", x: "同一模型，不同人的产出天差地别，差距全在<em>需求表达精度</em>。把 Prompt 当合同写：双方义务、边界、验收一条条列清楚。" },
        { t: "h2", x: "一、五要素合同模板" },
        { t: "code", lang: "markdown", code: "## 背景\n我要给博客加文章收藏功能，技术栈是原生 JS + LocalStorage。\n\n## 目标\n实现收藏/取消收藏，收藏页支持批量取消与关键词筛选。\n\n## 约束\n- 不引入任何第三方库，兼容 file:// 协议直接打开\n- 所有用户输入渲染前必须 HTML 转义\n\n## 交付物\n- data.js 新增 toggleFav / favArticles 接口\n- collect.html 收藏页 + collect.js 页面逻辑\n\n## 验收标准\n- 收藏状态刷新页面后不丢失\n- 取消收藏有二次确认弹窗" },
        { t: "h2", x: "二、十二反模式速查" },
        { t: "ol", items: [
          "背景缺失：模型只能猜你的业务上下文",
          "目标混杂：一个 Prompt 塞三个不相关任务",
          "约束沉默：没说不许用框架，它就给你上全家桶",
          "示例为零：一个输入输出样例胜过十句形容",
          "角色错位：让模型「随便写写」它就真的随便写写",
          "（其余六条：过度礼貌、篇幅失控、迭代无据、验收缺失、方言混杂、边界跳跃）"
        ] },
        { t: "h3", x: "进阶技巧：思维链与少样本" },
        { t: "p", x: "复杂推理任务引导模型「先分步骤再作答」；格式敏感任务给两个黄金示例。<strong>示例质量 > 示例数量</strong>，两个精挑的胜过十个随手的。" },
        { t: "quote", x: "Prompt 的上限，就是你需求表达力的上限。" },
        { t: "img", seed: "prompt-contract", alt: "Prompt 五要素合同" },
        { t: "p", x: "把五要素模板存成代码片段，每次让 AI 干活前先填合同——返工率肉眼可见地下降。" }
      ]
    },
    {
      id: "a021", pinned: false,
      title: "虚拟列表终极方案：十万行数据滚动如丝",
      abbr: "xnlb zjfa sw hs j gd rs",
      category: "性能优化", tags: ["性能优化", "浏览器", "JavaScript"],
      author: "Nova",
      publishTime: "2023-08-20 16:45:00", updateTime: "2023-08-28 11:30:00",
      reads: 17650, likes: 1372, favs: 845,
      cover: "linear-gradient(135deg,#06b6d4,#10b981,#84cc16)",
      excerpt: "DOM 只渲染视口内的二十行，十万行数据照样 60fps。固定行高、动态行高、双向滚动三套方案一次讲透，附完整实现。",
      content: [
        { t: "p", x: "长列表的灾难从万行开始：节点越多，布局与绘制越贵。<strong>虚拟列表的哲学：看不见的节点不值得存在</strong>，视口外只保留数学。" },
        { t: "h2", x: "一、固定行高：数学最优解" },
        { t: "code", lang: "javascript", code: "// 核心：滚动偏移量直接换算出可见区间，O(1)\nfunction visibleRange(scrollTop, viewportH, rowH, total) {\n  const start = Math.max(0, Math.floor(scrollTop / rowH) - 3);       // 上缓冲 3 行\n  const end   = Math.min(total, Math.ceil((scrollTop + viewportH) / rowH) + 3); // 下缓冲 3 行\n  return { start, end };\n}\n// 撑起真实滚动高度：顶部 spacer 模拟被裁掉的行\nspacer.style.height = total * rowH + 'px';\nlist.style.transform  = 'translateY(' + start * rowH + 'px)'; // transform 不触发布局" },
        { t: "h2", x: "二、动态行高：先估后量再修正" },
        { t: "ol", items: [
          "渲染前用估算高度布局，渲染后测量真实高度写入缓存",
          "估算偏差累计到该行之前的位置，滚动条不跳变的关键是<em>锚点补偿</em>",
          "二次滚动命中缓存区间后，直接走固定行高的 O(1) 快路径"
        ] },
        { t: "h3", x: "双向滚动的第三个坑" },
        { t: "p", x: "聊天记录向上加载历史时，插入节点会让 scrollTop 飘移。解法：<strong>记录插入前的首元素位置，插入后把滚动位置补回该元素</strong>，视觉零抖动。" },
        { t: "ul", items: [
          "回收池复用 DOM 节点，滚动全程零 GC 压力",
          "用 IntersectionObserver 触发区间外节点卸载",
          "触屏设备给惯性滚动留双倍缓冲区"
        ] },
        { t: "quote", x: "性能优化的尽头是「不渲染」：最好的帧是没画的帧。" },
        { t: "img", seed: "virtual-list", alt: "虚拟列表视口示意" },
        { t: "p", x: "十万行实测：滚动平均帧耗 2.8ms、内存恒定 41MB、无长任务告警——数据不说谎，DOM 数量才是万恶之源。" }
      ]
    },
    {
      id: "a022", pinned: false,
      title: "建站第一课：我的博客为什么从零手写而不用框架",
      abbr: "jz dyk wd bk sm lc lx sc e by kj",
      category: "开发随想", tags: ["架构设计", "阅读笔记", "职业成长"],
      author: "Nova",
      publishTime: "2023-03-30 08:00:00", updateTime: "2023-04-06 22:10:00",
      reads: 8420, likes: 654, favs: 402,
      cover: "linear-gradient(135deg,#64748b,#475569,#0ea5e9)",
      excerpt: "2023 年还手写原生 JS 建博客，是复古还是任性？都不是。关于学习本质、数据主权与长期主义的一次完整自白。",
      content: [
        { t: "p", x: "朋友看到我的技术栈愣住了：没有框架、没有构建器、没有后端。<strong>纯 HTML + CSS + 原生 JS</strong>，数据全在浏览器本地。这不是行为艺术，是三个经过深思熟虑的决定。" },
        { t: "h2", x: "一、决定一：学习的本质是造轮子" },
        { t: "p", x: "框架解决的是「别重复造轮子」，但轮子怎么转的，只有亲手造过才懂。手写一遍数据层、路由层、渲染层，再看任何框架源码都是降维打击。" },
        { t: "ul", items: [
          "手写存储适配层，才理解 React 为什么需要状态管理库",
          "手写事件委托与转义渲染，才理解框架为什么要虚拟 DOM",
          "手写防抖节流与懒加载，性能优化从此有了肌肉记忆"
        ] },
        { t: "h2", x: "二、决定二：数据主权的边界实验" },
        { t: "p", x: "点赞、评论、收藏、阅读轨迹全部落在 LocalStorage——不设服务器，就没有隐私条款；没有账户体系，就没有数据泄露。<em>访客的每一次互动都只属于访客自己</em>。" },
        { t: "code", lang: "javascript", code: "// 数据主权的最小实现：一层薄薄的适配，永不越界\nNB.store.set('nb_likes', ['a001', 'a006']);   // 点赞只写本地\nNB.store.get('nb_likes', []);                  // 读取永不联网\n// 关闭浏览器再打开：数据还在 —— 这就是全部承诺" },
        { t: "h2", x: "三、决定三：长期主义的成本曲线" },
        { t: "p", x: "框架会过时，原生规范只会演进。2023 年写的 <code>querySelector</code>、<code>requestAnimationFrame</code>、CSS 变量，在可预见的十年里都不会失效。<strong>维护成本随时间递减的代码，才值得写十年</strong>。" },
        { t: "quote", x: "最酷的技术选型，是三年后回看依然没被推翻的那一个。" },
        { t: "img", seed: "first-lesson", alt: "建站第一课" },
        { t: "p", x: "当然这不是反框架宣言——工作中我天天写 React。只是这座小小的空间站，我想亲手拧好每一颗螺丝。" }
      ]
    }
  ];

  /* ============================================================
     种子评论确定性生成器
     入参：文章 id 数组（来自 data.js 合并后的 ALL）
     出参：{ 文章id: [{id, nick, content, time, mine:false}] }
     确定性保证：文章 id 哈希驱动 PRNG，任何机器任何时刻生成结果一致，
     首次构建后快照到 LocalStorage，此后不再重算（离线加速）
     ============================================================ */
  var NICKS = [
    "星尘旅人", "像素猎人", "量子狐狸", "霓虹猫", "银河修理工",
    "深海终端", "野生编译器", "月面工程师", "赛博吟游诗人", "光子尘",
    "零点引力", "波函数坍缩", "内存泄漏侠", "涡轮蜗牛", "硅基诗人"
  ];
  var CPOOL = [
    "写得太细了，收藏慢慢消化，感谢站长！",
    "看完立刻在项目里试了，效果拔群，来还愿。",
    "这段源码拆解比我看过的大部分教程都透彻。",
    "前排围观，配图审美也在线，科幻感拉满。",
    "有个疑问：弱网环境下这套方案需要降级处理吗？",
    "已经在团队内部转发了，下次周会分享这篇。",
    "结尾那句话说到心坎里了，技术之外的成长更重要。",
    "实测数据很扎实，不是拍脑袋的结论，好评。",
    "蹲一个续篇，想看进阶版的实现细节。",
    "作为刚入行的新人，这篇直接解决了我的知识盲区。",
    "背景特效和内容质量一样讲究，细节控狂喜。",
    "试了下评论区，点赞收藏刷新都不丢，本地存储玩明白了。",
    "兼容性这块补充一句：老版 Safari 也测过没问题。",
    "终于有人把工程化和 AI 结合讲清楚了，逻辑闭环。",
    "站长更新频率稳，文章质量更稳，已经设成首页了。"
  ];

  /** 字符串 → 32 位无符号哈希（FNV-1a 变体，全程 >>> 保证非负） */
  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h;
  }
  /** mulberry32 伪随机：种子确定则序列确定 */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  ND.buildSeedComments = function (articleIds) {
    var out = {};
    (articleIds || []).forEach(function (id) {
      var r = rng(hash32(id));
      var count = 2 + Math.floor(r() * 5);          // 每篇 2~6 条
      // 以文章发布时间为基准顺延生成评论时间（需要查到文章本身）
      var base = Date.now();
      var pool = (ND.articles1 || []).concat(ND.articles2 || [], ND.articles3 || []);
      for (var i = 0; i < pool.length; i++) {
        if (pool[i].id === id) { base = new Date(pool[i].publishTime.replace(/-/g, "/")).getTime() || base; break; }
      }
      var list = [];
      for (var k = 0; k < count; k++) {
        var nick = NICKS[Math.floor(r() * NICKS.length)];
        var content = CPOOL[Math.floor(r() * CPOOL.length)];
        var t = base + (1 + Math.floor(r() * 30)) * 86400e3 + Math.floor(r() * 86400e3);
        var d = new Date(t);
        var p2 = function (x) { return (x < 10 ? "0" : "") + x; };
        list.push({
          id: id + "-s" + k,
          nick: nick,
          content: content,
          time: d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds()),
          mine: false
        });
      }
      out[id] = list;
    });
    return out;
  };

  /* ============================================================
     留言板种子数据（8 条公开留言）
     ============================================================ */
  ND.messages = [
    { id: "m1", nick: "量子狐狸", content: "第一次来就被星云背景惊艳到了，请问光带特效的教程什么时候出？", time: "2026-11-30 21:18:44", mine: false },
    { id: "m2", nick: "像素猎人", content: "从 a022 那篇一路考古过来，建站思路太对味了，已加入书签文件夹置顶。", time: "2026-11-12 09:02:17", mine: false },
    { id: "m3", nick: "月面工程师", content: "感谢！按容器查询那篇重构了组件库，样式代码直接少了一千行。", time: "2026-10-08 15:41:03", mine: false },
    { id: "m4", nick: "深海终端", content: "主题切换的过渡做得真顺滑，特别是赛博朋克配色，很赛博！", time: "2026-09-19 23:55:36", mine: false },
    { id: "m5", nick: "野生编译器", content: "大模型本地部署那篇救了我的显卡，量化参数直接抄作业成功。", time: "2026-08-25 12:29:51", mine: false },
    { id: "m6", nick: "霓虹猫", content: "收藏页的批量管理很顺手，建议下期讲讲音效引擎的实现～", time: "2026-07-14 19:08:29", mine: false },
    { id: "m7", nick: "光子尘", content: "手机端排版完全没有错乱，横屏竖屏都舒服，响应式功底可见一斑。", time: "2026-06-02 08:47:12", mine: false },
    { id: "m8", nick: "赛博吟游诗人", content: "在这个博客留下了第一条留言，愿代码与星光同在。", time: "2026-05-20 22:33:05", mine: false }
  ];

  /* ============================================================
     站点档案：关于本站页 + 首页侧栏个人信息卡共用
     ============================================================ */
  ND.profile = {
    name: "Nova",
    title: "全栈工程师 / 视觉特效爱好者",
    sign: "以光年为尺，丈量代码宇宙",
    intro: "六年一线大厂前端经验，主攻工程化体系与浏览器图形学。相信长期主义，业余时间运营这座漂浮在赛博深空的空间站，记录技术、审美与思考。",
    skills: [
      { name: "JavaScript / TypeScript", pct: 96 },
      { name: "CSS 架构 / 动效设计", pct: 92 },
      { name: "性能优化 / 浏览器原理", pct: 90 },
      { name: "工程化 / CI-CD", pct: 86 },
      { name: "AI 工程 / 大模型应用", pct: 82 },
      { name: "Rust / WebAssembly", pct: 74 }
    ],
    socials: [
      { icon: "🐙", name: "GitHub", url: "https://github.com" },
      { icon: " 𝕏", name: "X / Twitter", url: "https://x.com" },
      { icon: "📮", name: "RSS 订阅", url: "https://nova.blog/feed.xml" },
      { icon: "✉️", name: "邮件联系", url: "mailto:nova@nova.blog" }
    ]
  };

  /* ============================================================
     公告跑马灯：首页侧栏滚动通知
     ============================================================ */
  ND.notices = [
    "🎉 全站第 22 篇文章已发布，工程化专题持续连载中",
    "🧪 评论与点赞数据全部保存在你的浏览器本地，刷新不丢失",
    "🎨 试试右下角工具栏：四套主题 + 六款壁纸随时切换",
    "🔔 简拼搜索已上线：输入 zlj 可以搜到「极大体积」相关文章",
    "🛰️ 建议收藏本站，深空信号偶尔不稳定，回访更安心"
  ];

  /* ============================================================
     壁纸库：6 款科技风渐变壁纸（css 为完整 background 简写值）
     theme.setWall 会把它写入 body 的 --wallpaper-image 变量
     ============================================================ */
  ND.wallpapers = [
    {
      id: "nebula", name: "深空星云", size: "cover",
      css: "radial-gradient(ellipse 80% 60% at 70% -10%, rgba(56,189,248,.22), transparent 60%), radial-gradient(ellipse 60% 50% at 15% 110%, rgba(168,85,247,.20), transparent 60%), radial-gradient(ellipse 90% 70% at 50% 50%, rgba(13,20,40,.35), rgba(3,6,14,.92)), linear-gradient(160deg, #04060f 0%, #0a1128 45%, #060a18 100%)"
    },
    {
      id: "aurora", name: "冰蓝极光", size: "cover",
      css: "radial-gradient(ellipse 70% 55% at 20% 0%, rgba(34,211,238,.28), transparent 60%), radial-gradient(ellipse 65% 60% at 85% 15%, rgba(59,130,246,.24), transparent 55%), radial-gradient(ellipse 100% 80% at 50% 100%, rgba(2,8,20,.9), rgba(3,7,18,.95)), linear-gradient(180deg, #030816 0%, #061c33 60%, #04101f 100%)"
    },
    {
      id: "neon", name: "霓虹都市", size: "cover",
      css: "radial-gradient(ellipse 60% 45% at 85% 8%, rgba(236,72,153,.25), transparent 58%), radial-gradient(ellipse 55% 40% at 10% 30%, rgba(250,146,60,.20), transparent 55%), radial-gradient(ellipse 90% 70% at 45% 80%, rgba(88,28,135,.35), rgba(10,4,20,.94)), linear-gradient(150deg, #0c0418 0%, #1c0b33 55%, #0a0514 100%)"
    },
    {
      id: "matrix", name: "代码矩阵", size: "cover",
      css: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(16,185,129,.20), transparent 60%), radial-gradient(ellipse 60% 50% at 80% 90%, rgba(20,184,166,.18), transparent 55%), radial-gradient(ellipse 100% 100% at 50% 50%, rgba(4,16,12,.55), rgba(2,10,8,.95)), linear-gradient(170deg, #02100b 0%, #062018 50%, #030d0a 100%)"
    },
    {
      id: "sunset", name: "赛博落日", size: "cover",
      css: "radial-gradient(ellipse 65% 45% at 75% 12%, rgba(251,146,60,.30), transparent 58%), radial-gradient(ellipse 55% 45% at 20% 20%, rgba(244,63,94,.22), transparent 55%), radial-gradient(ellipse 95% 75% at 50% 95%, rgba(30,10,5,.9), rgba(12,5,3,.95)), linear-gradient(165deg, #0f0604 0%, #2b0f14 55%, #0d0508 100%)"
    },
    {
      id: "grid", name: "全息网格", size: "cover",
      css: "repeating-linear-gradient(0deg, transparent 0 38px, rgba(56,189,248,.07) 38px 39px), repeating-linear-gradient(90deg, transparent 0 38px, rgba(168,85,247,.06) 38px 39px), radial-gradient(ellipse 80% 60% at 50% 110%, rgba(14,165,233,.25), transparent 60%), linear-gradient(180deg, #05070f 0%, #0a1224 60%, #04060e 100%)"
    }
  ];
})(window);
