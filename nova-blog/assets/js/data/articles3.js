/* ============================================================
   NOVA BLOG - 模拟数据 第三部分 (articles3.js)
   文章数据 a016 ~ a022 + 评论种子 / 留言种子 / 公告 / 站长档案
   说明：评论种子按文章 ID 哈希确定性生成，保证每次刷新数据一致
   ============================================================ */
(function (w) {
  'use strict';
  var A = [];

  A.push({
    id: 'a016',
    title: '网站性能优化实战：LCP 从 4.2s 到 1.1s',
    abbr: 'wzxnxyscLCPc4.2sd1.1s',
    summary: '一次真实的性能优化战役：定位、假设、验证、量化收益。Core Web Vitals 四大指标全部转绿，本文记录了完整的排查路径与每个优化项的真实贡献。',
    author: 'Kite', category: '性能优化',
    tags: ['性能', 'Web'],
    cover: 'linear-gradient(135deg,#e11d48,#f59e0b)',
    publishTime: '2025-02-14 09:45:00', updateTime: '2025-02-16 20:30:00',
    views: 8900, likes: 1620, favorites: 389, pinned: false,
    content: [
      { t: 'p', x: '移动端 LCP 4.2s，跳出率 58%。三个月优化战役后 LCP 1.1s、跳出率 31%。这篇文章按<em>真实时间线</em>复盘每一个优化动作的实际收益。' },
      { t: 'h2', x: '一、先定位，再动手' },
      { t: 'p', x: '用 Lighthouse + Chrome Tracing 双管齐下，我们发现 LCP 元素是首屏大图，而它的加载被三件事拖延：JS 解析阻塞、未压缩的原图（2.8MB）、以及阻塞渲染的第三方统计脚本。' },
      { t: 'h2', x: '二、优化一：图片，占收益的 45%' },
      { t: 'ol', items: [
        'AVIF/WebP 双格式 + picture 兜底：2.8MB → 210KB',
        '响应式尺寸（srcset）：移动端只加载 750px 宽版本',
        '首屏图 priority + fetchpriority="high"，其余全部懒加载',
        '占位图使用主题色渐变，杜绝布局抖动（CLS）'
      ] },
      { t: 'code', lang: 'html', code: '<!-- 首屏关键图：高优先级 + 现代格式兜底 -->\n<picture>\n  <source type="image/avif" srcset="hero-750.avif 750w, hero-1440.avif 1440w"\n          sizes="(max-width: 750px) 100vw, 60vw" />\n  <img src="hero-750.webp" alt="首页主视觉" width="750" height="420"\n       fetchpriority="high" decoding="async" />\n</picture>' },
      { t: 'h2', x: '三、优化二：JS 体积手术，占收益的 30%' },
      { t: 'ul', items: [
        '路由级代码分割：首屏只加载入口 chunk（300KB → 90KB）',
        '删除 moment.js 换 dayjs：省 65KB（历史遗留最容易漏）',
        '统计脚本改为 idle 时动态注入，从阻塞链里彻底移除',
        '依赖树审计：用一个 import 就砍掉整个 lodash，换原生 API'
      ] },
      { t: 'h2', x: '四、优化三：渲染链路，占收益的 15%' },
      { t: 'p', x: '字体是隐形杀手：<em>FOIT 期间文本不可见</em>。对策是 font-display: swap + 字体子集化（中文常用 3500 字从 4.2MB 砍到 380KB），再加 preload 提前加载首屏字重。' },
      { t: 'h2', x: '五、优化四：缓存与网络，占收益的 10%' },
      { t: 'ul', items: [
        '静态资源内容哈希 + immutable 缓存一年',
        '关键接口加 stale-while-revalidate：二次访问接口 0 等待',
        '开启 HTTP/2 与 Brotli 压缩，传输体积再降 18%'
      ] },
      { t: 'img', seed: 16, alt: '优化前后 Core Web Vitals 对比' },
      { t: 'quote', x: '复盘结论：性能优化 80% 的收益来自"删"而不是"加"——删阻塞、删冗余依赖、删无谓动效。先测量，永远先测量。' }
    ]
  });

  A.push({
    id: 'a017',
    title: '浏览器渲染流水线：一帧背后的秘密',
    abbr: 'llsqrlsxlyzdmbdm',
    summary: '16.67ms 里，浏览器要做完解析、样式、布局、绘制、合成五件大事。理解这条流水线，你才能真正明白为什么 transform 比 top 动画流畅。',
    author: '凌星Nova', category: '前端开发',
    tags: ['性能', '浏览器'],
    cover: 'linear-gradient(135deg,#0891b2,#6366f1)',
    publishTime: '2025-01-19 20:15:00', updateTime: '2025-01-21 10:08:00',
    views: 7150, likes: 1290, favorites: 274, pinned: false,
    content: [
      { t: 'p', x: '屏幕刷新率 60Hz 意味着每一帧只有 <strong>16.67ms</strong> 的预算。浏览器在这条预算线内要跑完一条五级流水线，任何一级超时都会掉帧。' },
      { t: 'h2', x: '一、流水线五级工序' },
      { t: 'ol', items: [
        '<strong>JavaScript</strong>：执行脚本，可能触发样式变更',
        '<strong>Style</strong>：计算每个节点的最终样式（Recalculate Style）',
        '<strong>Layout</strong>：几何计算，确定每个节点的位置大小',
        '<strong>Paint</strong>：光栅化生成图层纹理',
        '<strong>Composite</strong>：合成线程把图层合并输出到屏幕'
      ] },
      { t: 'h2', x: '二、重排与重绘的成本天梯' },
      { t: 'p', x: '改 <em>top/left</em> 触发 Layout + Paint + Composite 全链路；改 <em>transform/opacity</em> 只走 Composite，由合成线程独立完成，<strong>主线程卡死它照样流畅</strong>。这就是动画性能的分水岭。' },
      { t: 'code', lang: 'javascript', code: '// 反面教材：布局属性动画（每帧重排）\nel.style.top = y + \'px\';\n\n// 正确姿势：合成器属性动画（跳过 Layout/Paint）\nel.style.transform = \'translateY(\' + y + \'px)\';\n\n// 频繁读写的死亡组合：布局抖动（Layout Thrashing）\nfor (const item of items) {\n  const h = item.offsetHeight;      // 写后读，强制同步重排\n  item.style.height = h * 2 + \'px\';\n}\n// 解法：先批量读，再批量写（读写分离）' },
      { t: 'h2', x: '三、图层：合成的基本单位' },
      { t: 'p', x: 'will-change 或 3D transform 会把元素提升为独立图层。图层是把双刃剑：<em>隔离重绘范围</em>，但每个图层都占显存。全页乱加 will-change 反而会内存爆炸。' },
      { t: 'ul', items: [
        '提升时机：仅对确定要动画的元素使用 will-change',
        '用完即弃：动画结束后移除，避免常驻图层浪费显存',
        '检查工具：DevTools → Layers 面板可视化所有图层'
      ] },
      { t: 'h2', x: '四、requestAnimationFrame 的正确用法' },
      { t: 'code', lang: 'javascript', code: 'let ticking = false;\nfunction onScroll() {\n  if (!ticking) {\n    requestAnimationFrame(() => {\n      updateUI();          // 每帧只做一次 UI 更新\n      ticking = false;\n    });\n    ticking = true;        // 合并同一帧内的多次滚动事件\n  }\n}\nwindow.addEventListener(\'scroll\', onScroll, { passive: true });' },
      { t: 'img', seed: 17, alt: '渲染流水线示意图' },
      { t: 'p', x: '记住这个心智模型：<strong>JS 是乘客，渲染流水线是车</strong>。你的任务不是把每行代码写快，而是别让任何一段代码挤占整车的座位。' }
    ]
  });

  A.push({
    id: 'a018',
    title: '前端监控体系搭建：从错误捕获到性能埋点',
    abbr: 'qdjkxtzjcwbdhdxnmd',
    summary: '用户端白屏了，你却毫不知情？一套完整的前端监控 = 错误监控 + 性能埋点 + 行为追踪 + 告警分级。本文给出可落地的最小可用方案。',
    author: 'Kite', category: '前端开发',
    tags: ['工程化', '监控'],
    cover: 'linear-gradient(135deg,#334155,#10b981)',
    publishTime: '2024-12-08 14:22:00', updateTime: '2024-12-10 09:33:00',
    views: 5300, likes: 940, favorites: 187, pinned: false,
    content: [
      { t: 'p', x: '前端监控的价值公式：<strong>发现时间从"用户投诉后"提前到"发生 10 秒内"</strong>。这篇文章不讲大而全的平台，只讲两个星期就能落地的最小方案。' },
      { t: 'h2', x: '一、错误监控的三张网' },
      { t: 'ul', items: [
        '<strong>window.onerror</strong>：捕获同步 JS 运行时错误',
        '<strong>unhandledrejection</strong>：捕获未处理的 Promise 异常（占比最高）',
        '<strong>资源 error 事件（捕获阶段）</strong>：监控图片/脚本加载失败'
      ] },
      { t: 'code', lang: 'javascript', code: '// 三张网一起撒：注意采集堆栈降噪与采样率\nwindow.addEventListener(\'error\', e => {\n  if (e.target && (e.target.src || e.target.href)) {\n    report({ type: \'resource\', url: e.target.src, ts: Date.now() });\n  } else {\n    report({ type: \'js\', msg: e.message, stack: e.error?.stack, ts: Date.now() });\n  }\n}, true);  // 捕获阶段才能拦住资源错误\n\nwindow.addEventListener(\'unhandledrejection\', e => {\n  report({ type: \'promise\', reason: String(e.reason?.message || e.reason) });\n});' },
      { t: 'h2', x: '二、白屏检测：比报错更早的信号' },
      { t: 'p', x: '很多致命错误不一定触发 onerror（如致命的 CSS 阻塞）。白屏检测方案：<em>页面加载 3 秒后，对关键容器取 DOM 采样</em>，若元素点全为空则上报 fatal。' },
      { t: 'h2', x: '三、性能埋点：Web Vitals 三指标' },
      { t: 'code', lang: 'javascript', code: 'import { onLCP, onINP, onCLS } from \'web-vitals\';\n\n// LCP：最大内容绘制（首屏体感）\nonLCP(m => report({ kpi: \'LCP\', v: m.value, id: m.id }));\n// INP：交互延迟（2024 起替代 FID）\nonINP(m => report({ kpi: \'INP\', v: m.value }));\n// CLS：累积布局偏移\nonCLS(m => report({ kpi: \'CLS\', v: m.value }));' },
      { t: 'h2', x: '四、告警分级：别让狼来了' },
      { t: 'ol', items: [
        '<strong>P0 致命</strong>：白屏率 > 1% 或接口 5xx 突增——电话叫醒',
        '<strong>P1 严重</strong>：JS 错误率环比翻倍——工作群 @负责人',
        '<strong>P2 观察</strong>：单次错误、性能缓慢劣化——日报汇总',
        '所有告警必须附带：版本号、灰度标识、聚类指纹，否则告警就是噪音'
      ] },
      { t: 'img', seed: 18, alt: '监控大盘示意图' },
      { t: 'quote', x: '踩坑提醒：上报接口本身也可能失败，务必用 sendBeacon 或降级队列，且对上报做 10%~20% 采样，别让监控把性能拖垮。' }
    ]
  });

  A.push({
    id: 'a019',
    title: 'TypeScript 类型体操入门：用类型写算法',
    abbr: 'TypeScript lxtrmyxlxsj',
    summary: '条件类型、映射类型、递归类型——当你能用类型系统实现深度对象转只读时，你就真正理解了图灵完备的类型世界。本文带你从零通关五大经典体操题。',
    author: '凌星Nova', category: '前端开发',
    tags: ['TypeScript'],
    cover: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
    publishTime: '2024-11-11 09:00:00', updateTime: '2024-11-13 18:26:00',
    views: 8400, likes: 1750, favorites: 402, pinned: false,
    content: [
      { t: 'p', x: '类型体操不是炫技，而是<em>对类型系统工作原理的深度理解</em>。掌握之后你会发现：以前写不出的泛型工具，原来只是差几个基础概念。' },
      { t: 'h2', x: '一、四大基础原子' },
      { t: 'ul', items: [
        '<strong>条件类型</strong>：T extends U ? X : Y，类型的 if-else',
        '<strong>infer</strong>：在 extends 中声明待推断的占位变量',
        '<strong>映射类型</strong>：遍历联合类型生成新对象类型',
        '<strong>递归</strong>：类型可以引用自身，这是"图灵完备"的根基'
      ] },
      { t: 'h2', x: '二、体操一：DeepReadonly' },
      { t: 'code', lang: 'typescript', code: '// 递归只读：每一层属性都变成 readonly\ntype DeepReadonly<T> = T extends (infer R)[]\n  ? DeepReadonlyArray<R>\n  : T extends object\n    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }\n    : T;\n\ninterface DeepReadonlyArray<R> extends ReadonlyArray<DeepReadonly<R>> {}' },
      { t: 'h2', x: '三、体操二：获取函数参数类型与返回值' },
      { t: 'code', lang: 'typescript', code: '// Parameters / ReturnType 的手写实现\ntype MyParameters<T extends (...args: any) => any> =\n  T extends (...args: infer P) => any ? P : never;\n\ntype MyReturnType<T extends (...args: any) => any> =\n  T extends (...args: any) => infer R ? R : never;\n\nfunction fetchUser(id: string) { return { id, name: \'Nova\' }; }\ntype User = MyReturnType<typeof fetchUser>;  // { id: string; name: string }' },
      { t: 'h2', x: '四、体操三：元组转联合与字符串转数字' },
      { t: 'code', lang: 'typescript', code: '// 元组转联合：[number, string] -> number | string\ntype TupleToUnion<T extends any[]> = T[number];\n\n// 字符串转数字："42" -> 42（利用模板字面量递归）\ntype StringToNumber<S extends string> =\n  S extends `${infer N extends number}` ? N : never;' },
      { t: 'quote', x: '调试技巧：类型报错看不懂时，用 VSCode 悬停查看展开结果，或临时用 type X = ... 断点分步拆解，永远不要一口吃成胖子。' },
      { t: 'h2', x: '五、什么时候该停手' },
      { t: 'p', x: '类型体操有三条红线：<em>可读性崩坏</em>、<em>编译时间爆炸</em>、<em>队友看不懂</em>。业务代码里超过三层的嵌套条件类型就应该改用运行时校验。体操用于基础设施，不用于业务表单。' },
      { t: 'img', seed: 19, alt: '类型体操难度阶梯图' },
      { t: 'p', x: '推荐练习平台：type-challenges。从 easy 开始通关，你的泛型功力会有质的飞跃。' }
    ]
  });

  A.push({
    id: 'a020',
    title: '量子计算正在逼近：现行密码学的新危机',
    abbr: 'lzjszzbjxxmmdxxwj',
    summary: 'RSA 的安全感建立在"大数分解很难"之上，而 Shor 算法在量子计算机面前会把它变成纸糊的。本文聊聊后量子密码学的迁移现状与普通开发者该做什么。',
    author: 'Kite', category: '行业观察',
    tags: ['量子', '安全', '趋势'],
    cover: 'linear-gradient(135deg,#4f46e5,#0891b2)',
    publishTime: '2024-10-06 15:35:00', updateTime: '2024-10-08 11:12:00',
    views: 6800, likes: 1450, favorites: 296, pinned: false,
    content: [
      { t: 'p', x: '量子计算对密码学的威胁不是"未来某天"，而是<em>现在就要开始应对</em>——因为"先收集、后解密"（Harvest Now, Decrypt Later）的攻击已经真实存在。' },
      { t: 'h2', x: '一、RSA 为什么会被击穿' },
      { t: 'p', x: '经典计算机分解一个 2048 位大数需要宇宙年龄的时间；而 Shor 算法在足够规模的容错量子计算机上，<strong>多项式时间内即可完成分解</strong>。同样的命运还落在 ECC 头上。' },
      { t: 'ul', items: [
        '对称加密（AES）：Grover 算法只是"减半"其有效强度，密钥翻倍即可续命',
        '公钥体系（RSA/ECC）：Shor 算法直接击穿，无解，必须换算法',
        '哈希：目前被认为足够安全'
      ] },
      { t: 'h2', x: '二、后量子密码学（PQC）进展' },
      { t: 'p', x: 'NIST 已经在 2024 年正式发布首批 PQC 标准：<strong>ML-KEM（原 Kyber）</strong>负责密钥封装、<strong>ML-DSA（原 Dilithium）</strong>负责数字签名，均基于格密码（Lattice）。' },
      { t: 'quote', x: '混合模式是当前主流过渡方案：TLS 握手中同时使用 X25519（经典）+ ML-KEM（后量子），两条腿走路，任何一条被击穿都还有保底。' },
      { t: 'h2', x: '三、普通开发者的行动清单' },
      { t: 'ol', items: [
        '盘点敏感数据的"生命周期"：需要保密 10 年以上的数据现在就应考虑 PQC',
        '关注所用语言的 crypto 库版本：OpenSSL 3.5+ 已内置 ML-KEM',
        '证书与签名链路迁移时优先选择"混合签名"方案',
        '不要自行实现密码学原语，永远用经过审计的标准库'
      ] },
      { t: 'img', seed: 20, alt: '量子威胁时间线示意图' },
      { t: 'p', x: '密码学迁移从来都是以十年为单位的长跑。<strong>今天开始了解 PQC 的人，就是十年后负责迁移的人。</strong>' }
    ]
  });

  A.push({
    id: 'a021',
    title: '边缘计算与 CDN 的下一站：从缓存节点到算力网络',
    abbr: 'byjsyCDNdxyzhjdswsl',
    summary: 'CDN 不再只管发缓存：边缘函数、边缘数据库、AI 推理正在把算力推向离用户 20ms 的地方。本文梳理边缘计算的三次进化与落地建议。',
    author: 'Kite', category: '后端架构',
    tags: ['后端', '架构', '趋势'],
    cover: 'linear-gradient(135deg,#0f766e,#6366f1)',
    publishTime: '2024-09-16 10:50:00', updateTime: '2024-09-18 19:05:00',
    views: 4450, likes: 780, favorites: 143, pinned: false,
    content: [
      { t: 'p', x: '过去十年 CDN 的关键词是"缓存"，下一个十年的关键词是<strong>"算力下沉"</strong>。当节点距离用户只剩一跳，很多架构假设都要重写。' },
      { t: 'h2', x: '一、边缘的三次进化' },
      { t: 'ol', items: [
        '<strong>1.0 静态缓存</strong>：就近返回图片与脚本，解决带宽与时延',
        '<strong>2.0 动态加速</strong>：路由优化 + 协议优化，动态请求也变快',
        '<strong>3.0 边缘计算</strong>：在节点上直接跑代码——边缘函数、边缘 KV、边缘 AI 推理'
      ] },
      { t: 'h2', x: '二、边缘函数改变了什么' },
      { t: 'p', x: '一段鉴权逻辑部署在边缘后，全球任意用户的验证延迟都 < 50ms——不用再"就近回源"。它催生了新一代全栈框架的默认架构：<em>SSR 在边缘跑，数据库用区域化副本</em>。' },
      { t: 'code', lang: 'javascript', code: '// Edge Function：A/B 分流 + 个性化头注入\nexport default {\n  async fetch(request, env) {\n    const bucket = Math.random() < 0.5 ? \'A\' : \'B\';\n    const res = await fetch(request);\n    const res2 = new Response(res.body, res);\n    res2.headers.set(\'x-experiment\', bucket);\n    // 边缘 KV：用户属性就近读写，无需回源\n    await env.EDGE_KV.put(\'exp:\' + ip, bucket, { ttl: 3600 });\n    return res2;\n  }\n};' },
      { t: 'h2', x: '三、什么业务适合下沉边缘' },
      { t: 'ul', items: [
        '适合：鉴权、AB 实验、个性化首屏、Bot 防御、图片实时处理',
        '不适合：强事务、跨边缘一致性写、超大状态（受限于 128MB 内存）',
        '灰度策略：先放"可丢弃"业务试水（如日志清洗），再逐步迁移核心'
      ] },
      { t: 'img', seed: 21, alt: '边缘算力网络拓扑图' },
      { t: 'quote', x: '一句话判断：如果你的逻辑是"无状态、短平快、读多写少"，边缘就是它的天选之地；反之请留在中心机房。' }
    ]
  });

  A.push({
    id: 'a022',
    title: '沉浸式 Web 体验：Three.js 星际漫游指南',
    abbr: 'cmswtyThreejsxjmyzn',
    summary: '从场景、相机、灯光三要素到粒子星系、后期泛光，再到移动端性能保命技巧——这是一份带你从零做出可交互 3D 星系的实战地图。',
    author: '凌星Nova', category: '前端开发',
    tags: ['Three.js', 'WebGL', '动效'],
    cover: 'linear-gradient(135deg,#7c3aed,#f43f5e)',
    publishTime: '2024-08-08 21:00:00', updateTime: '2024-08-10 13:44:00',
    views: 10600, likes: 2240, favorites: 498, pinned: false,
    content: [
      { t: 'p', x: 'WebGL 让浏览器拥有了 GPU 渲染能力，而 <strong>Three.js</strong> 把它从"偏移量地狱"里解救出来。这篇文章带你 90 分钟内做出一个可拖拽旋转的星际场景。' },
      { t: 'h2', x: '一、三要素：场景、相机、灯光' },
      { t: 'code', lang: 'javascript', code: 'import * as THREE from \'three\';\n\n// 场景：所有 3D 对象的容器\nconst scene = new THREE.Scene();\nscene.fog = new THREE.FogExp2(0x05070f, 0.0018);  // 深空雾效，拉开层次\n\n// 透视相机：fov 角度 60 最接近人眼\nconst camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2000);\ncamera.position.set(0, 4, 12);\n\n// 渲染器：开启抗锯齿与色调映射，HDR 质感的关键\nconst renderer = new THREE.WebGLRenderer({ antialias: true });\nrenderer.toneMapping = THREE.ACESFilmicToneMapping;\ndocument.body.appendChild(renderer.domElement);' },
      { t: 'h2', x: '二、星空粒子带的正确写法' },
      { t: 'p', x: '一万颗星星的正确姿势是 <em>BufferGeometry + Points</em>，而不是一万个 Mesh。一次 draw call 渲染全部星星，这是性能的分水岭。' },
      { t: 'code', lang: 'javascript', code: 'const COUNT = 12000;\nconst positions = new Float32Array(COUNT * 3);\nconst colors = new Float32Array(COUNT * 3);\nfor (let i = 0; i < COUNT; i++) {\n  const r = 40 + Math.random() * 160;\n  const theta = Math.random() * Math.PI * 2;\n  const phi = Math.acos(Math.random() * 2 - 1);   // 球面均匀分布\n  positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);\n  positions[i * 3 + 1] = r * Math.cos(phi);\n  positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);\n  const c = new THREE.Color().setHSL(0.5 + Math.random() * 0.3, 0.8, 0.6);\n  colors.set([c.r, c.g, c.b], i * 3);\n}\nconst starGeo = new THREE.BufferGeometry();\nstarGeo.setAttribute(\'position\', new THREE.BufferAttribute(positions, 3));\nstarGeo.setAttribute(\'color\', new THREE.BufferAttribute(colors, 3));\nscene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({\n  size: 0.7, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false\n})));' },
      { t: 'h2', x: '三、泛光后期：霓虹感的关键' },
      { t: 'p', x: '没有后期泛光（Bloom）的霓虹材质只是"亮色"，有了 UnrealBloomPass 才真正"发光"。注意 bloom 强度控制在 0.6~1.2，过曝会显脏。' },
      { t: 'h2', x: '四、移动端保命三招' },
      { t: 'ul', items: [
        '降分辨率：<em>renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))</em>',
        '粒子减半：检测 UA 或 touch 后把 COUNT 砍半',
        '帧率自适应：用 FPS 采样动态关闭 Bloom 与阴影'
      ] },
      { t: 'img', seed: 22, alt: 'Three.js 星系渲染效果图' },
      { t: 'p', x: '3D 体验的终极心法：<strong>先保 60FPS，再谈炫技</strong>。用户原谅画面的朴素，但绝不原谅卡顿。' }
    ]
  });

  w.NOVA_DATA.articles3 = A;

  /* ============================================================
     评论种子生成器：按文章 ID 哈希确定性生成，刷新不改变
     ============================================================ */
  var NICKS = ['星际旅人', '像素诗人', '代码挖矿工', '月面漫步者', '量子跃迁', '深海终端', '夜航西飞', '赛博格1010', '拾荒的AI', '递归梦想家', '光年之外', ' SilentCoder ', '冰原信使', '逆熵而行', '弦外之音', '普朗克常数', '图灵的猫', '星尘收藏家'];
  var CMT_POOL = [
    '干货满满，收藏了！已经转发到团队群，明天站会用这篇文章做分享。',
    '写得太好了，逻辑清晰配图到位，比我看过的很多付费专栏质量都高。',
    '正好在项目里遇到类似的问题，这篇文章简直是雪中送炭，感谢博主！',
    '看完立刻去自己项目里试了一下，果然有效，回 来 交 作 业 了。',
    '博主更新频率可以再高一点吗，每周都在等新文章，催更+1',
    '这个配色和动效真的绝了，光是这个博客本身的视觉就值得反复研究。',
    '有些地方其实还可以再深入一层，比如缓存失效策略那部分，期待续篇。',
    '作为一个刚入门的新人，居然大部分都看懂了，说明讲解功力真的很强。',
    '数据那些部分我复现了一遍，结论完全一致，楼主的实测精神值得点赞。',
    '评论区质量也很高，学到不少额外的东西，这博客的氛围太棒了。',
    '已三连：点赞、收藏、分享。这样的文章值得被更多人看到。',
    '有个小问题想请教：如果数据量再大一个数量级，这套方案还成立吗？',
    '深夜刷到这篇文章，一口气读完，睡眠时间 -1，知识量 +100。',
    '求博主出一期视频教程，文字看不过瘾，想跟着敲一遍代码。',
    '观点很有启发性，不过我有一点不同的看法，想跟博主和楼友们讨论下。'
  ];
  var TIMES = ['09:14:32', '10:47:15', '12:03:44', '13:56:08', '15:22:51', '16:38:27', '18:41:09', '20:15:36', '21:48:53', '22:30:17'];

  // 简易确定性哈希：同一 id 每次生成相同序列，避免刷新后数据漂移
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h;
  }

  var C = {};
  (w.NOVA_DATA.articles3 || []).concat([]).forEach(function () {}); // 占位，真实生成在下面统一做
  w.NOVA_DATA.buildSeedComments = function (articleIds) {
    articleIds.forEach(function (id, idx) {
      var h = hash(id);
      var count = 2 + (h % 6);            // 每篇 2~7 条
      var list = [];
      for (var i = 0; i < count; i++) {
        var hh = hash(id + '#' + i);
        list.push({
          id: id + '-c' + (i + 1),
          nick: NICKS[(hh + i) % NICKS.length],
          content: CMT_POOL[(hh >>> 3) % CMT_POOL.length],
          time: '2025-' + String(1 + (hh % 12)).padStart(2, '0') + '-' + String(1 + (hh % 28)).padStart(2, '0') + ' ' + TIMES[(hh >>> 2) % TIMES.length],
          likes: (hh >>> 5) % 88
        });
      }
      C[id] = list;
    });
    return C;
  };

  /* ---------- 留言板种子（公开留言，全站可见） ---------- */
  w.NOVA_DATA.messages = [
    { id: 'm1', nick: '星际旅人', content: '第一次来这个博客，被首页的粒子背景惊到了！请问是用 Canvas 还是 WebGL 实现的？', time: '2025-11-29 21:36:02', likes: 34 },
    { id: 'm2', nick: '月面漫步者', content: '博主的三体系列文章写得太有味道了，工程视角读科幻，这个角度太独特了，期待更多。', time: '2025-11-27 19:02:45', likes: 28 },
    { id: 'm3', nick: '代码挖矿工', content: 'LoRA 那篇救了我，显卡只有 3060，按文章配置跑通了第一次微调，特来留言感谢！', time: '2025-12-01 11:23:10', likes: 52 },
    { id: 'm4', nick: '赛博格1010', content: '建议加一个夜间阅读模式的时间段自动切换功能，晚上忘了开护眼模式眼睛好酸（笑）', time: '2025-12-02 23:05:33', likes: 19 },
    { id: 'm5', nick: '光年之外', content: '站长站龄统计这个小彩蛋好戳我，愿博客陪你跑过更多十年。', time: '2025-12-03 08:47:29', likes: 41 },
    { id: 'm6', nick: '图灵的猫', content: 'TypeScript 类型体操那篇终于让我看懂了 infer，大学四年没搞明白的东西一篇文章搞定。', time: '2025-12-03 16:18:54', likes: 37 },
    { id: 'm7', nick: '拾荒的AI', content: '整个站的交互细节太舒服了，连滚动条的配色都和主题联动，强迫症狂喜。', time: '2025-12-03 22:41:07', likes: 22 },
    { id: 'm8', nick: '夜航西飞', content: '请问博主接不接设计外包？我们团队想做一个同风格的产品官网，看到这个博客就走不动路了。', time: '2025-12-04 00:12:38', likes: 15 }
  ];

  /* ---------- 公告滚动 ---------- */
  w.NOVA_DATA.notices = [
    '祝大家 <b>2026 年新年快乐</b>，代码无 Bug，需求不返工！',
    '全新主题系统上线：<b>深空暗黑 / 简约亮色 / 护眼墨绿 / 赛博朋克</b>四套主题一键切换',
    '文章详情页支持<b>字号、行距、亮度</b>个性化调节，设置自动保存',
    '留言板已开放，欢迎来<b>留言板</b>和站长唠五毛钱的技术',
    '本站已支持<b>离线访问</b>与本地数据持久化，你的点赞评论永不丢失'
  ];

  /* ---------- 站长档案（侧栏 + 关于页共用） ---------- */
  w.NOVA_DATA.profile = {
    name: '凌星 Nova',
    role: '全栈工程师 / 星际漫游爱好者',
    motto: '在约束中寻找自由，在代码里仰望星空。',
    skills: [
      { name: 'JavaScript / TypeScript', lv: 92 },
      { name: 'CSS 动效与可视化', lv: 88 },
      { name: 'Node.js 服务端', lv: 80 },
      { name: 'AI 工程化', lv: 75 },
      { name: '3D / WebGL', lv: 68 }
    ],
    socials: [
      { name: 'GitHub', icon: '◈', url: 'https://github.com' },
      { name: '掘金', icon: '◉', url: 'https://juejin.cn' },
      { name: 'Bilibili', icon: '▶', url: 'https://bilibili.com' },
      { name: 'Twitter', icon: '𝕏', url: 'https://twitter.com' },
      { name: '邮箱', icon: '✉', url: 'mailto:nova@nova-blog.dev' }
    ],
    about: [
      { year: '2026', title: '博客全面重构', desc: '四主题系统 + 离线持久化 + 全息动效，全站纯前端实现，向"极致体验"发起冲击。' },
      { year: '2025', title: '深耕 AI 工程化', desc: '把大模型塞进真实业务流水线：RAG 知识库、LoRA 微调、智能体协作，踩坑无数也收获满满。' },
      { year: '2024', title: '开源与写作双线并进', desc: '维护 3 个开源组件库，全年输出技术长文 40+ 篇，博客累计访问突破十万。' },
      { year: '2023', title: '成为独立开发者', desc: '离开大厂舒适区，开始远程办公与独立开发，做了 2 款小产品，失败了一款、成长了十倍。' },
      { year: '2022', title: '入行与启蒙', desc: '从写下第一行 JavaScript 开始，被浏览器"一次编写、处处运行"的哲学深深吸引。' }
    ]
  };

  /* ---------- 内置壁纸清单（渐变生成，离线可用） ---------- */
  w.NOVA_DATA.wallpapers = [
    { id: 'none',  name: '星空默认', css: 'none' },
    { id: 'nebula', name: '星云紫', css: 'radial-gradient(1200px 800px at 15% 10%, rgba(124,58,237,.35), transparent 60%), radial-gradient(1000px 700px at 85% 80%, rgba(14,165,233,.3), transparent 60%), #05070f' },
    { id: 'aurora', name: '极光绿', css: 'radial-gradient(1100px 700px at 80% 15%, rgba(16,185,129,.32), transparent 60%), radial-gradient(900px 700px at 20% 85%, rgba(45,212,191,.28), transparent 60%), #041014' },
    { id: 'ember', name: '脉冲橙', css: 'radial-gradient(1000px 700px at 85% 20%, rgba(249,115,22,.3), transparent 60%), radial-gradient(1100px 800px at 10% 90%, rgba(236,72,153,.26), transparent 60%), #0f0508' },
    { id: 'grid', name: '全息网格', css: 'linear-gradient(rgba(56,189,248,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,.07) 1px, transparent 1px), #05070f', size: '44px 44px, 44px 44px, auto' },
    { id: 'deep', name: '深空黑', css: 'radial-gradient(1400px 900px at 50% -10%, rgba(56,189,248,.14), transparent 55%), #02040a' }
  ];
})(window);
