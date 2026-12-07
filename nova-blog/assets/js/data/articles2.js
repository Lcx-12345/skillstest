/* ============================================================
   NOVA BLOG - 模拟数据分片 2/3 (data/articles2.js)
   内容：文章 a009 ~ a015（schema 与分片 1 完全一致）
   ============================================================ */
(function (w) {
  'use strict';
  var ND = (w.NOVA_DATA = w.NOVA_DATA || {});

  ND.articles2 = [
    {
      id: "a009", pinned: false,
      title: "TypeScript 类型体操入门：从 Partial 源码读懂映射类型",
      abbr: "typescript lxct rm cf partial ym dd yslx",
      category: "前端工程化", tags: ["TypeScript", "JavaScript"],
      author: "Nova",
      publishTime: "2025-12-05 21:00:00", updateTime: "2025-12-12 10:30:00",
      reads: 21066, likes: 1655, favs: 1023,
      cover: "linear-gradient(135deg,#3b82f6,#06b6d4,#14b8a6)",
      excerpt: "类型体操不是炫技，是读懂工具类型源码的必修课。从最简单的 Partial 开始，一步步拆解映射类型、索引访问与条件类型的组合拳。",
      content: [
        { t: "p", x: "很多同学背了一堆工具类型却不敢点进 lib.es5.d.ts 看源码。其实核心语法只有三个：<strong>映射类型、索引访问、条件类型</strong>。读懂它们，所有工具类型都是透明的。" },
        { t: "h2", x: "一、Partial：五行的世界观" },
        { t: "code", lang: "typescript", code: "// 官方源码：遍历 T 的所有键，每一项都变成可选\n// [K in keyof T] 是映射语法，\"?\" 是可选修饰符\n// typeof T[K] 复用原属性类型 —— 索引访问\ninterface Partial<T> {\n  [K in keyof T]?: T[K];\n}" },
        { t: "p", x: "映射类型的本质是<em>对键集合做变换</em>：in 操作符逐个取出键，右侧决定新类型长什么样。加上修饰符 -? 可以剥离可选性，这就是 Required 的全部秘密。" },
        { t: "h2", x: "二、条件类型：类型层的 if 语句" },
        { t: "code", lang: "typescript", code: "type Unwrap<T> = T extends Promise<infer U> ? U : T;\n\ntype A = Unwrap<Promise<number>>;  // number\ntype B = Unwrap<string>;           // string\n// infer U：在 extends 子句里「捕获」未知类型，类似正则的捕获组" },
        { t: "h3", x: "分布式条件类型的陷阱" },
        { t: "p", x: "裸类型参数参与条件判断时会自动分发：Union extends X 会逐成员判断再合并结果。想关掉分发，用 <code>[T] extends [X]</code> 包一层元组即可。" },
        { t: "h2", x: "三、实战：强类型的 event emitter" },
        { t: "code", lang: "typescript", code: "type EventMap = { login: { uid: string }; pay: { amount: number } };\n\nclass Emitter<E extends Record<string, unknown>> {\n  on<K extends keyof E>(ev: K, fn: (p: E[K]) => void): void;\n  emit<K extends keyof E>(ev: K, p: E[K]): void;\n  // 事件名与载荷类型强制配对，写错直接编译报错\n}" },
        { t: "ul", items: [
          "keyof 取键联合，typeof 取值类型，两者常配合出现",
          "never 是所有类型的子类型，常用于穷尽检查兜底",
          "类型编程的边界：超过三层嵌套就该考虑换成代码生成"
        ] },
        { t: "quote", x: "类型是给编译器的测试用例：写得越准，运行时越稳。" },
        { t: "img", seed: "ts-gym", alt: "类型体操训练路径" },
        { t: "p", x: "建议的练习路径：读 Partial → 手写 Pick/Omit → 挑战 DeepPartial → 最后给团队工具库贡献一个 StrongEventEmitter。" }
      ]
    },
    {
      id: "a010", pinned: false,
      title: "Shader 入门十讲（一）：片元着色器画出流动光带",
      abbr: "shader rm sj y pgszqh hc ld gd",
      category: "视觉特效", tags: ["WebGL", "动效设计", "Canvas"],
      author: "Nova",
      publishTime: "2025-10-19 15:00:00", updateTime: "2025-10-27 20:15:00",
      reads: 17350, likes: 1408, favs: 812,
      cover: "linear-gradient(135deg,#a78bfa,#6366f1,#0ea5e9)",
      excerpt: "全站背景的流动光带只用了二十行 GLSL。从 uv 坐标讲起，用噪声函数与极坐标画出会呼吸的极光，Shader 入门第一课。",
      content: [
        { t: "p", x: "Shader 的心智模型只有一句话：<strong>每个像素独立并行地回答同一个问题——我该是什么颜色</strong>。想通这点，所有 GLSL 代码都会变得直观。" },
        { t: "h2", x: "一、uv：像素的身份证" },
        { t: "p", x: "片元着色器拿到的是归一化坐标 uv（0~1）。以画布中心为原点重映射，配合宽高比修正，是一切视觉程序的第一步。" },
        { t: "code", lang: "glsl", code: "// 以中心为原点，修正宽高比避免拉伸\nvec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);\nfloat d = length(uv);            // 到中心的距离：画圆的基础\nfloat a = atan(uv.y, uv.x);      // 极角：画放射纹理的基础" },
        { t: "h2", x: "二、噪声：自然的数学造假" },
        { t: "p", x: "随机毫无美感，<em>平滑的随机</em>才是自然的。value noise 用插值抹平随机网格，再叠加多个倍频（FBM），就能得到云、极光、水波的质感。" },
        { t: "code", lang: "glsl", code: "// FBM：四层倍频噪声叠加，高频减半振幅\nfloat fbm(vec2 p) {\n  float v = 0.0, amp = 0.5;\n  for (int i = 0; i < 4; i++) {\n    v += amp * noise(p);\n    p *= 2.0; amp *= 0.5;\n  }\n  return v;\n}\n// 光带主体：极角 + 时间流动 + 噪声扰动\nfloat band = smoothstep(0.42, 0.5, fbm(vec2(a * 1.5, u_time * 0.3)) + d * 0.3);" },
        { t: "h3", x: "调色与输出" },
        { t: "code", lang: "glsl", code: "// 余弦调色板：一个函数穿越所有霓虹色系\nvec3 palette(float t) {\n  return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));\n}\ngl_FragColor = vec4(palette(band + d * 0.4), 1.0);" },
        { t: "ul", items: [
          "smoothstep(a,b,x) 是 Shader 里的柔边刷，比 if-else 优雅得多",
          "mix(a,b,t) 线性混合两色，透明度渐变全靠它",
          "时间 uniform u_time 别忘取模，浮点精度会漂移"
        ] },
        { t: "quote", x: "数学不好写不了 Shader 是谣言，会加减乘除和三角函数就够了。" },
        { t: "img", seed: "shader-light-band", alt: "流动光带效果预览" },
        { t: "p", x: "把光带代码糊到全屏 canvas 上，叠一层 mix-blend-mode: screen，你就拥有了本站同款极光背景。" }
      ]
    },
    {
      id: "a011", pinned: false,
      title: "React Server Components 心智模型：服务端不是后端",
      abbr: "react server components xzmx fwbd sb hd",
      category: "前端工程化", tags: ["React", "工程化", "性能优化"],
      author: "Nova",
      publishTime: "2025-08-30 10:10:00", updateTime: "2025-09-06 18:40:00",
      reads: 16688, likes: 1287, favs: 766,
      cover: "linear-gradient(135deg,#0ea5e9,#2563eb,#7c3aed)",
      excerpt: "RSC 最容易被误解为「把组件放到服务器跑」。真正的心智模型是：渲染树被拆成了服务端分支与客户端分支，数据获取与交互各归其位。",
      content: [
        { t: "p", x: "RSC 的革新不在「跑在哪」，而在<strong>组件树的物理切分</strong>：静态内容留在服务端（零 JS 下发），交互孤岛用 client component 标注。Bundle 体积从「整棵树」瘦身到「交互叶节点」。" },
        { t: "h2", x: "一、两个世界，一条边界" },
        { t: "ul", items: [
          "Server Component：async/await 直接取数，不进 bundle，无 hooks",
          "Client Component：'use client' 声明，可交互可状态，不能 async",
          "边界规则：服务端组件可以把组件当 props 传给客户端组件（children 穿越边界）"
        ] },
        { t: "code", lang: "jsx", code: "// 服务端：取数 + 静态壳，零客户端 JS\nasync function ArticlePage({ id }) {\n  const article = await db.article.find(id);   // 直接访问数据层\n  return (\n    <Layout>\n      <ArticleBody article={article} />        {/* 服务端渲染 */}\n      <LikeButton articleId={id}>               {/* 客户端孤岛 */}\n        <SharePanel />                          {/* children 穿越边界 */}\n      </LikeButton>\n    </Layout>\n  );\n}" },
        { t: "h2", x: "二、序列化即契约" },
        { t: "p", x: "跨边界的 props 必须可序列化——函数（除 server action）、Class 实例都过不去。这迫使我们在边界处做<em>数据形态设计</em>，反而是好事：接口自然变清晰。" },
        { t: "h3", x: "Server Actions：表单回归" },
        { t: "code", lang: "jsx", code: "// 服务端函数直接被表单调用，渐进增强不需要 JS 也能提交\nasync function addComment(formData) {\n  'use server';\n  await db.comment.create({ text: formData.get('text') });\n  revalidatePath('/article/1');\n}\n<form action={addComment}>\n  <input name=\"text\" />\n</form>" },
        { t: "quote", x: "RSC 的口号：让 JS 的默认值归零，交互按需付费。" },
        { t: "img", seed: "rsc-tree", alt: "RSC 组件树切分示意" },
        { t: "p", x: "迁移经验：先把数据获取层改成 async 服务端组件，再逐个把交互叶子（按钮、输入框）下沉为 client 孤岛，bundle 通常能砍掉一半以上。" }
      ]
    },
    {
      id: "a012", pinned: false,
      title: "网络请求优化的七个层级：从 DNS 到流式渲染",
      abbr: "wlqq yh dq g cj cf dns d lsx xr",
      category: "性能优化", tags: ["网络", "性能优化", "浏览器"],
      author: "Nova",
      publishTime: "2025-07-04 09:45:00", updateTime: "2025-07-11 14:20:00",
      reads: 14233, likes: 1088, favs: 654,
      cover: "linear-gradient(135deg,#22d3ee,#3b82f6,#8b5cf6)",
      excerpt: "首屏慢，九成慢在网络上。按收益从高到低排好七个优化层级，每一层都有明确的度量指标与实操清单，照着做就能快。",
      content: [
        { t: "p", x: "性能优化最忌讳无头苍蝇式乱试。网络链路的优化像洋葱，<strong>从外层到内层</strong>逐层剥：连接建立 → 资源调度 → 传输体积 → 解析执行 → 渲染策略。" },
        { t: "h2", x: "第一层：连接优化" },
        { t: "ul", items: [
          "DNS 预解析：dns-prefetch 提前解析第三方域名",
          "预热握手：preconnect 对关键源提前完成 TCP+TLS",
          "HTTP/3：QUIC 0-RTT 建连，弱网收益翻倍"
        ] },
        { t: "h2", x: "第二层：资源调度" },
        { t: "code", lang: "html", code: "<!-- 关键 CSS 阻塞解析，必须最高优先级 -->\n<link rel=\"stylesheet\" href=\"critical.css\" fetchpriority=\"high\">\n<!-- 首屏大图提前抢带宽，非首屏图懒加载 -->\n<img src=\"hero.webp\" fetchpriority=\"high\">\n<img src=\"below.webp\" loading=\"lazy\" decoding=\"async\">\n<!-- 字体防闪烁 + 预载 -->\n<link rel=\"preload\" href=\"nova.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>" },
        { t: "h3", x: "第三层：体积瘦身" },
        { t: "ol", items: [
          "压缩：Brotli 比 gzip 再省 15~20%，静态资源预压缩",
          "格式：图片统一 AVIF/WebP，字体只保留用到的字形子集",
          "代码：Tree-shaking 之外，重点查 polyfill 按需注入"
        ] },
        { t: "h2", x: "第四层：传输与渲染策略" },
        { t: "p", x: "流式渲染让 TTFB 之后的内容<strong>边到边画</strong>：HTML 分段输出 + Suspense 边界，骨架屏时长趋近于零。数据侧用 edge cache 把动态接口变成「伪静态」。" },
        { t: "quote", x: "指标不说谎：LCP 目标 2.5s、INP 目标 200ms，每次优化前后都该贴出数字。" },
        { t: "img", seed: "network-layers", alt: "网络优化七层级" },
        { t: "p", x: "把七层清单贴在团队 wiki 上，每次性能专项按序过一遍——洋葱要一层层剥，慢也要一层层治。" }
      ]
    },
    {
      id: "a013", pinned: false,
      title: "我给博客加了个粒子星云：Canvas 2D 性能压榨实录",
      abbr: "w gbk jlg lhx y canvas 2d xnb yz sl",
      category: "视觉特效", tags: ["Canvas", "性能优化", "动效设计"],
      author: "Nova",
      publishTime: "2025-05-21 22:00:00", updateTime: "2025-05-29 09:50:00",
      reads: 13870, likes: 1152, favs: 601,
      cover: "linear-gradient(135deg,#f472b6,#fb923c,#facc15)",
      excerpt: "90 个粒子 + 邻近连线，如何做到常年 60fps、标签页隐藏自动停机、移动端自动降载？一篇Canvas 2D 动画的完整工程实录。",
      content: [
        { t: "p", x: "背景粒子看似简单，工程细节一大堆：<em>渲染节流、连接线开销、设备适配、页面隐藏停机</em>。本站星云背景的全部决策过程都在这篇文章里。" },
        { t: "h2", x: "一、粒子系统的最小架构" },
        { t: "p", x: "每个粒子只有位置、速度、半径、色相四个状态；每帧做「积分 → 回弹 → 绘制」三步，单帧复杂度 O(n)。" },
        { t: "code", lang: "javascript", code: "// 邻近连线是最大开销：O(n²) 必须剪枝\nfor (let i = 0; i < dots.length; i++) {\n  for (let j = i + 1; j < dots.length; j++) {\n    const dx = dots[i].x - dots[j].x;\n    const dy = dots[i].y - dots[j].y;\n    // 先比平方距离，省掉开方 —— 大量点直接短路跳过\n    if (dx * dx + dy * dy < LINK * LINK) {\n      drawLine(dots[i], dots[j], 1 - Math.hypot(dx, dy) / LINK);\n    }\n  }\n}" },
        { t: "h2", x: "二、性能四板斧" },
        { t: "ol", items: [
          "单 rAF 驱动：所有动画共享一个 requestAnimationFrame，严禁多循环",
          "平方距离剪枝：先比较 dx²+dy²，通过才开方算透明度",
          "visibilitychange 停机：标签页不可见立即 cancelAnimationFrame",
          "设备降载：移动端粒子数 90→40，连线距离 120→90"
        ] },
        { t: "h3", x: "连线优化的进阶思路" },
        { t: "p", x: "把画布划分成 120px 网格桶，粒子只与同桶及邻桶粒子比较，复杂度从 O(n²) 降到近 O(n)。90 个粒子用不上，粒子数过千就该上了。" },
        { t: "quote", x: "动画性能的黄金法则：不画看不到的东西，不算用不上的数。" },
        { t: "img", seed: "canvas-nebula", alt: "粒子星云背景" },
        { t: "p", x: "内存方面：粒子数组定长复用、不产生逐帧垃圾、canvas 尺寸跟随视口去抖重设——长时间挂着内存曲线也是一条直线。" }
      ]
    },
    {
      id: "a014", pinned: false,
      title: "Claude 式 Agent 工作流拆解：让 AI 真正干完一个需求",
      abbr: "claude sh agent gzfc cj r ai zz gw xy qgq",
      category: "人工智能", tags: ["AI", "大模型", "工程化"],
      author: "Nova",
      publishTime: "2025-03-08 13:20:00", updateTime: "2025-03-16 11:10:00",
      reads: 28905, likes: 2246, favs: 1633,
      cover: "linear-gradient(135deg,#34d399,#10b981,#0ea5e9)",
      excerpt: "聊天框里的 AI 只会出主意，Agent 模式的 AI 会自己动手。计划、工具、记忆、反思四大件怎么搭？一套可复用的工程拆解。",
      content: [
        { t: "p", x: "让 AI 干完一个完整需求，难点从来不是模型智商，而是<strong>工程编排</strong>：任务怎么拆、工具怎么给、上下文怎么管、错了怎么救。" },
        { t: "h2", x: "一、四大件总览" },
        { t: "ul", items: [
          "计划器：把模糊需求翻译成有依赖关系的任务图",
          "工具集：读文件、改代码、跑命令、搜网页，每个工具带权限边界",
          "记忆层：短期上下文窗口 + 长期向量库，过期信息及时压缩",
          "反思环：每步执行后自检结果，失败自动换路径而非硬重试"
        ] },
        { t: "h2", x: "二、任务拆解的颗粒度艺术" },
        { t: "p", x: "拆太粗，模型在单步里迷路；拆太细，上下文被流程噪音淹没。经验值：<strong>单任务一次模型调用可以完成的体积</strong>，即「一个文件级别的一次改动」。" },
        { t: "code", lang: "json", code: "{\n  \"task\": \"给文章卡片加阅读进度环\",\n  \"steps\": [\n    { \"id\": 1, \"act\": \"read\",  \"arg\": \"src/components/Card.tsx\" },\n    { \"id\": 2, \"act\": \"edit\",  \"arg\": \"插入 progress ring 子组件\" },\n    { \"id\": 3, \"act\": \"test\",  \"arg\": \"npm test -- card\" },\n    { \"id\": 4, \"act\": \"verify\", \"arg\": \"视觉走查 375px/1440px 两档\" }\n  ]\n}" },
        { t: "h3", x: "工具设计的三个纪律" },
        { t: "ol", items: [
          "参数即契约：工具入参用 JSON Schema 强约束，拒绝自然语言入参",
          "失败可恢复：每个工具要么成功返回数据，要么返回结构化错误",
          "幂等优先：同一任务重跑不产生副作用叠加"
        ] },
        { t: "quote", x: "Agent 不是更聪明的聊天机器人，是更守纪律的初级工程师。" },
        { t: "img", seed: "agent-workflow", alt: "Agent 工作流四大件" },
        { t: "p", x: "评估方面别只看「能不能跑通」：评审通过率、返工次数、上下文膨胀速率才是 Agent 质量的核心指标。" }
      ]
    },
    {
      id: "a015", pinned: false,
      title: "我的 2025 效率系统：Obsidian + cron + 一个自动化脚本库",
      abbr: "wd 2025 xlxt obsidian crl y g zdh jbk",
      category: "工具效率", tags: ["工具效率", "Shell", "阅读笔记"],
      author: "Nova",
      publishTime: "2025-01-17 08:30:00", updateTime: "2025-01-24 20:00:00",
      reads: 9875, likes: 742, favs: 489,
      cover: "linear-gradient(135deg,#fbbf24,#f97316,#ef4444)",
      excerpt: "工具越换越少，系统越用越简单。公开我的三层效率栈：知识层 Obsidian、调度层 cron、执行层脚本库，附全部脚本源码。",
      content: [
        { t: "p", x: "折腾过四十多款效率工具后的结论：<strong>系统比工具重要，习惯比系统重要</strong>。现在只剩三层结构，每层一件趁手兵器。" },
        { t: "h2", x: "一、知识层：Obsidian 双链笔记" },
        { t: "ul", items: [
          "纯 Markdown 本地存储，数据主权在自己手里",
          "标签只做横向主题，链接承担纵向脉络，MOC 做导航枢纽",
          "每日笔记 + 间隔回顾插件，构成最轻量的记忆系统"
        ] },
        { t: "h2", x: "二、调度层：cron 是最被低估的自动化引擎" },
        { t: "code", lang: "bash", code: "# 每早 8 点：汇总日历+待办推送速览\n0 8 * * *  ~/bin/morning-brief.sh >> ~/.logs/brief.log 2>&1\n# 每周五 18 点：自动归档本周下载目录\n0 18 * * 5 ~/bin/archive-downloads.sh\n# 每月 1 号：备份笔记库到移动硬盘并校验哈希\n0 3 1 * *  ~/bin/backup-vault.sh --verify" },
        { t: "h2", x: "三、执行层：脚本库的三条军规" },
        { t: "ol", items: [
          "每个脚本只做一件事，组合靠管道不靠巨型函数",
          "所有脚本支持 --dry-run，先看再跑",
          "日志统一追加到 ~/.logs，出问题有据可查"
        ] },
        { t: "code", lang: "bash", code: "#!/usr/bin/env bash\n# morning-brief.sh —— 日程与任务速览（片段）\necho \"☀️ $(date '+%m-%d %a') 早安\"\ncalendar print --today || true\necho \"—— 未完成任务 ——\"\ntask list +TODAY || echo \"无，去玩吧\"" },
        { t: "quote", x: "自动化的尽头不是没有手工，而是把手工省下来给值得的事。" },
        { t: "img", seed: "efficiency-stack", alt: "三层效率栈" },
        { t: "p", x: "2026 年的唯一进化：给脚本库加一层 AI 网关——用自然语言调度既有脚本，而不是新造轮子。" }
      ]
    }
  ];
})(window);
