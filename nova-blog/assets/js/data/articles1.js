/* ============================================================
   NOVA BLOG - 模拟数据 第一部分 (articles1.js)
   文章数据 a001 ~ a008
   说明：
   - content 为结构化内容块数组，detail.js 按类型渲染富文本
   - cover 为 CSS 渐变背景串，用于卡片封面（离线可用，无需图片资源）
   - abbr 为标题拼音首字母缩写，用于"简拼匹配"搜索模式
   ============================================================ */
(function (w) {
  'use strict';
  // 数据挂载点：全局唯一命名空间 NOVA_DATA
  w.NOVA_DATA = w.NOVA_DATA || {};
  var A = [];

  /* ---------- 内置插画生成器：SVG 数据 URI，离线可渲染 ---------- */
  w.NOVA_IMG = function (seed, w2, h2) {
    seed = seed || 1; w2 = w2 || 900; h2 = h2 || 460;
    var hues = [190, 265, 30, 150, 320, 220];
    var h1 = hues[seed % hues.length], h2h = hues[(seed + 2) % hues.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w2 + '" height="' + h2 + '" viewBox="0 0 900 460">'
      + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="hsl(' + h1 + ',80%,55%)"/>'
      + '<stop offset="1" stop-color="hsl(' + h2h + ',75%,45%)"/></linearGradient>'
      + '<radialGradient id="o" cx="0.8" cy="0.2"><stop offset="0" stop-color="rgba(255,255,255,.35)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs>'
      + '<rect width="900" height="460" fill="#060a18"/>'
      + '<rect width="900" height="460" fill="url(#g)" opacity="0.85"/>'
      + '<rect width="900" height="460" fill="url(#o)"/>'
      + '<g stroke="rgba(255,255,255,.14)" stroke-width="1">'
      + '<path d="M0 115 H900 M0 230 H900 M0 345 H900 M150 0 V460 M300 0 V460 M450 0 V460 M600 0 V460 M750 0 V460"/></g>';
    // 伪随机星点：基于 seed 的确定性散布
    for (var i = 0; i < 46; i++) {
      var x = (seed * 137 + i * 331) % 900, y = (seed * 251 + i * 173) % 460, r = (i % 3) + 1;
      svg += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="rgba(255,255,255,' + (0.25 + (i % 5) * 0.14) + ')"/>';
    }
    svg += '<circle cx="' + (620 + seed * 11 % 160) + '" cy="' + (120 + seed * 7 % 90) + '" r="58" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>'
      + '<circle cx="' + (620 + seed * 11 % 160) + '" cy="' + (120 + seed * 7 % 90) + '" r="86" fill="none" stroke="rgba(255,255,255,.22)" stroke-dasharray="6 8"/>'
      + '<text x="40" y="416" font-family="monospace" font-size="20" fill="rgba(255,255,255,.75)">NOVA://VISUAL-' + (1000 + seed) + '</text>'
      + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* ---------- 文章数据 ---------- */
  A.push({
    id: 'a001',
    title: '2026 前端技术趋势全景解读：从微前端到 AI 驱动开发',
    abbr: 'qdjsqsqjjd',
    summary: '一年一度的前端趋势观察又来了。本文从工程化、渲染架构、AI 辅助开发、跨端方案四个维度，结合一线项目实践，解读 2026 年最值得投入注意力的技术方向。',
    author: '凌星Nova', category: '前端开发',
    tags: ['前端', 'AI', '工程化', '趋势'],
    cover: 'linear-gradient(135deg,#0ea5e9,#8b5cf6)',
    publishTime: '2025-11-28 10:24:00', updateTime: '2025-12-02 21:40:00',
    views: 12850, likes: 2360, favorites: 420, pinned: true,
    content: [
      { t: 'p', x: '每年年底我都会做一次系统性的趋势复盘，今年是第七年。如果说 2024 的关键词是"降本增效"，2025 是"AI 编程元年"，那么 <strong>2026 就是 AI 与工程化全面融合的元年</strong>。这篇文章不是罗列新名词，而是告诉你哪些技术值得真正投入，哪些只是昙花一现。' },
      { t: 'h2', x: '一、渲染架构：岛屿架构成为默认选项' },
      { t: 'p', x: '整页水合（Full Hydration）的时代正在落幕。Astro、Qwik 带火的<em>岛屿架构（Islands Architecture）</em>已经从"实验性方案"变成了内容型站点的事实标准：静态部分零 JS，交互岛屿按需水合。' },
      { t: 'ul', items: [
        '静态优先：90% 的内容页面不再携带运行时框架代码',
        '选择性水合：只有进入视口的岛屿才会激活脚本',
        '可恢复性（Resumability）替代水合，TTI 趋近于 0'
      ] },
      { t: 'quote', x: '经验之谈：内容占比超过 70% 的站点，迁到岛屿架构后首屏 JS 体积平均下降 62%。不要为了用框架而用框架。' },
      { t: 'h2', x: '二、AI 驱动开发：从 Copilot 到智能体协作' },
      { t: 'p', x: '2026 年最大的变化是 AI 从"代码补全工具"进化成了<strong>可协作的智能体</strong>。它不再只是补全下一行代码，而是理解整个仓库上下文：自动拆任务、写测试、修 Bug、跑 CI。' },
      { t: 'p', x: '我团队的实践路径是三步走：先让 AI 生成单测覆盖存量代码，再让 AI 参与 Code Review 打辅助，最后才放权让它独立完成小型 Feature。' },
      { t: 'code', lang: 'typescript', code: '// 2026 年的组件：由 AI 智能体生成的"意图式"接口\ninterface AgentTask {\n  intent: string;            // 用自然语言描述意图\n  constraints: Constraint[]; // 技术与设计约束\n  owner: \'human\' | \'agent\';  // 人机分工标识\n}\n\nasync function dispatch(task: AgentTask) {\n  const plan = await agent.plan(task.intent, task.constraints);\n  await reviewGate.humanCheck(plan);   // 人类审阅关键节点\n  return agent.execute(plan);\n}' },
      { t: 'h2', x: '三、工程化：Monorepo 与构建提速进入深水区' },
      { t: 'p', x: 'Rust 系工具链彻底接管了构建层。SWC、Turbopack、Rolldown 让"秒级全量构建"成为常态，工程团队的重心从"配置打包器"转移到<strong>缓存策略与依赖治理</strong>上。' },
      { t: 'ol', items: [
        '远端缓存（Remote Cache）覆盖率成为工程健康度核心指标',
        '依赖图可视化审计：超过 30 分钟的 CI 任务自动拆分',
        'ESM 全面取代 CJS，新库一律默认 Pure ESM'
      ] },
      { t: 'h2', x: '四、跨端与可视化：WebGPU 元年' },
      { t: 'p', x: 'WebGPU 支持率在 2026 年终于跨过了 90% 门槛。Three.js、Babylon.js 全面切换到 WebGPU 后端，原本 60 FPS 都吃力的粒子场景，现在轻松跑到 120 FPS。' },
      { t: 'p', x: '本站的粒子星云背景就是一个例子——在 WebGPU 路径下支持十万级粒子实时渲染，而在 Canvas 2D 降级路径下依然保持流畅（自动降级策略见 <em>fx.js</em> 源码）。' },
      { t: 'h2', x: '五、写给普通开发者的话' },
      { t: 'p', x: '趋势年年有，但底层逻辑从未变过：<strong>理解浏览器、理解网络、理解人机交互</strong>。工具会过时，这三样不会。与其焦虑追新，不如把 2026 年当作夯实内功的一年。' },
      { t: 'img', seed: 1, alt: '2026 前端技术趋势全景图' },
      { t: 'p', x: '以上就是今年的趋势解读。如果你有不同的观察，欢迎在评论区和我交流，我都会认真回复。' }
    ]
  });

  A.push({
    id: 'a002',
    title: '用 Canvas 手写一款赛博朋克风粒子引擎',
    abbr: 'yCandsxkcpbfzlyq',
    summary: '不借助任何第三方库，从运动模型、色彩系统到性能优化，手把手实现一个支持鼠标引力场、故障色散与拖尾残影的赛博粒子引擎。',
    author: '凌星Nova', category: '前端开发',
    tags: ['Canvas', '动效', 'JavaScript'],
    cover: 'linear-gradient(135deg,#f43f5e,#a21caf)',
    publishTime: '2025-11-20 09:12:00', updateTime: '2025-11-21 14:05:00',
    views: 8600, likes: 1540, favorites: 301, pinned: false,
    content: [
      { t: 'p', x: '粒子特效是前端动效的"必修课"，但要把粒子做出<em>赛博朋克的质感</em>，需要运动、色彩、性能三方面同时在线。这篇文章带你从零手写一个生产可用的粒子引擎。' },
      { t: 'h2', x: '一、运动模型：让粒子"有生命感"' },
      { t: 'p', x: '匀速直线运动的粒子是廉价的。我们给每个粒子引入三层力：<strong>恒定微扰（布朗噪声）+ 鼠标引力场 + 边界回弹</strong>，三者叠加后粒子会呈现出"呼吸式"的漂移感。' },
      { t: 'code', lang: 'javascript', code: 'class Particle {\n  constructor(w, h) {\n    this.x = Math.random() * w;\n    this.y = Math.random() * h;\n    const speed = 0.2 + Math.random() * 0.6;\n    const angle = Math.random() * Math.PI * 2;\n    this.vx = Math.cos(angle) * speed;\n    this.vy = Math.sin(angle) * speed;\n    this.r = 0.8 + Math.random() * 1.8;   // 半径分层，制造景深\n    this.hue = 170 + Math.random() * 110; // 青色到紫色的色相带\n  }\n  update(mouse, w, h) {\n    // 布朗微扰：每帧随机加速度，模拟热运动\n    this.vx += (Math.random() - 0.5) * 0.02;\n    this.vy += (Math.random() - 0.5) * 0.02;\n    // 鼠标引力场：距离 160px 内的粒子被吸引\n    if (mouse.active) {\n      const dx = mouse.x - this.x, dy = mouse.y - this.y;\n      const dist = Math.hypot(dx, dy);\n      if (dist < 160 && dist > 8) {\n        const f = (1 - dist / 160) * 0.035;\n        this.vx += (dx / dist) * f;\n        this.vy += (dy / dist) * f;\n      }\n    }\n    // 阻尼限速 + 边界回弹\n    this.vx *= 0.985; this.vy *= 0.985;\n    if (this.x < 0 || this.x > w) this.vx *= -1;\n    if (this.y < 0 || this.y > h) this.vy *= -1;\n    this.x += this.vx; this.y += this.vy;\n  }\n}' },
      { t: 'h2', x: '二、色彩系统：霓虹感的三个来源' },
      { t: 'p', x: '赛博朋克配色不是随机取色，而是<em>受控的色相带</em>。霓虹感的三个来源：高饱和色相带（青 170° → 紫 280°）、叠加混合模式（screen / lighter）、辉光（shadowBlur）。' },
      { t: 'ul', items: [
        'globalCompositeOperation = "lighter" 让粒子重叠处自然过曝，形成光感',
        'shadowBlur 控制在 8~14，过大会有明显性能惩罚',
        '粒子透明度与速度挂钩：跑得越快的粒子越亮，模拟能量'
      ] },
      { t: 'h2', x: '三、性能：不卡顿的三条铁律' },
      { t: 'p', x: '粒子特效翻车几乎都翻在性能上。三条铁律：<strong>用 rAF 统一驱动、避免每帧创建对象、用离屏 Canvas 缓存静态层</strong>。粒子连线检测要用空间网格（Spatial Grid），把 O(n²) 降下来。' },
      { t: 'code', lang: 'javascript', code: '// 空间网格连线优化：只检测邻近粒子的连线\nconst CELL = 120;\nfunction buildGrid(particles) {\n  const grid = new Map();\n  for (const p of particles) {\n    const key = ((p.x / CELL) | 0) + \',\' + ((p.y / CELL) | 0);\n    (grid.get(key) || grid.set(key, []).get(key)).push(p);\n  }\n  return grid;\n}' },
      { t: 'quote', x: '实测数据：500 粒子在 M1 芯片上，暴力双循环连线只能跑 38 FPS，换成空间网格后稳定 120 FPS。' },
      { t: 'h2', x: '四、故障色散（Glitch）点缀' },
      { t: 'p', x: '每隔随机 4~9 秒，触发一次 RGB 通道偏移：把画布内容按 R/G/B 三个通道分别以不同偏移量重绘，持续 3~5 帧，瞬间就有<em>黑客帝国的故障感</em>。' },
      { t: 'img', seed: 2, alt: '赛博粒子引擎运行效果图' },
      { t: 'p', x: '完整的引擎代码约 240 行，已应用在本站的背景特效中。你可以打开控制台观察帧率，或者直接阅读本站源码里的 fx.js。' }
    ]
  });

  A.push({
    id: 'a003',
    title: 'CSS Houdini 实战：绘制会呼吸的全息边框',
    abbr: 'CSSHoudiniszhzhhdxqbk',
    summary: '用 Paint Worklet 与 @property 注册自定义属性，实现一道随时间流动、随交互呼吸的全息渐变边框，彻底告别 background-position 的土法动画。',
    author: '苏晚晴', category: '设计美学',
    tags: ['CSS', '动效'],
    cover: 'linear-gradient(135deg,#22d3ee,#4f46e5)',
    publishTime: '2025-10-18 20:45:00', updateTime: '2025-10-19 11:30:00',
    views: 5320, likes: 892, favorites: 156, pinned: false,
    content: [
      { t: 'p', x: '全息边框（Holographic Border）这几年在赛博风设计里出镜率极高。大多数人用 <em>background-position 动画</em>模拟，但过度 60px 后就露馅。今天我们用 CSS Houdini 做一个真正"呼吸"的版本。' },
      { t: 'h2', x: '一、@property：让渐变角度可以参与过渡' },
      { t: 'p', x: '传统渐变角度是字符串，无法插值。注册成 <strong>&lt;angle&gt;</strong> 类型后，它就变成了可动画的数值属性。' },
      { t: 'code', lang: 'css', code: '@property --holo-angle {\n  syntax: \'<angle>\';\n  inherits: false;\n  initial-value: 0deg;\n}\n\n.holo-card {\n  border: 2px solid transparent;\n  background:\n    linear-gradient(#0d1224, #0d1224) padding-box,\n    conic-gradient(from var(--holo-angle),\n      #38bdf8, #a78bfa, #fb923c, #38bdf8) border-box;\n  animation: holo-spin 6s linear infinite;\n}\n@keyframes holo-spin {\n  to { --holo-angle: 360deg; }\n}' },
      { t: 'h2', x: '二、Paint Worklet：真正的绘制自由' },
      { t: 'p', x: 'Houdini 的 Paint Worklet 允许你像 Canvas 一样在 CSS 里作画。我们注册一个 paint(hologram) 工作器，绘制扫描线与噪点颗粒。' },
      { t: 'code', lang: 'javascript', code: '// hologram-paint.js\nregisterPaint(\'hologram\', class {\n  static get inputProperties() { return [\'--holo-density\']; }\n  paint(ctx, size, props) {\n    const density = parseInt(props.get(\'--holo-density\')) || 3;\n    for (let y = 0; y < size.height; y += density) {\n      ctx.fillStyle = \'rgba(56,189,248,\' + (0.03 + Math.random() * 0.05) + \')\';\n      ctx.fillRect(0, y, size.width, 1);   // 逐行扫描线\n    }\n  }\n});' },
      { t: 'quote', x: '兼容性提示：Paint Worklet 目前不支持 Safari，务必提供渐变降级方案。本站的做法是 @supports 检测后动态切换类名。' },
      { t: 'h2', x: '三、呼吸感来自节奏而非幅度' },
      { t: 'p', x: '呼吸动画的关键是<em>非对称贝塞尔曲线</em>：吸气用 0.35s，呼气用 1.4s，配合 8% 的亮度摆动，比对称呼吸更接近生物节律。' },
      { t: 'img', seed: 3, alt: '全息边框效果对比图' },
      { t: 'p', x: '本文示例代码都可以直接复制到项目中试用。如果你在 Safari 上需要完整效果，可以关注我下一篇关于 SVG 滤镜替代方案的文章。' }
    ]
  });

  A.push({
    id: 'a004',
    title: 'WebAssembly：让浏览器跑出原生速度',
    abbr: 'WebAssemblyrlsqpcysd',
    summary: '当 JSON 解析、图像处理、加密运算成为性能瓶颈时，WebAssembly 是那把最后的手术刀。本文用一个真实的图像水印案例，演示从 Rust 到 WASM 的完整链路。',
    author: 'Kite', category: '前端开发',
    tags: ['WebAssembly', '性能'],
    cover: 'linear-gradient(135deg,#f59e0b,#ef4444)',
    publishTime: '2025-09-30 15:20:00', updateTime: '2025-10-02 09:15:00',
    views: 4210, likes: 760, favorites: 133, pinned: false,
    content: [
      { t: 'p', x: '"JS 够用了"这句话对 90% 的业务是对的，但剩下 10% 的计算密集场景——视频滤镜、CAD 预览、加密签名——只有 <strong>WebAssembly</strong> 能救。' },
      { t: 'h2', x: '一、WASM 到底快在哪' },
      { t: 'p', x: 'WASM 是二进制指令格式，省去了 JS 的词法解析与 JIT 预热，配合线性内存（Linear Memory）避免了 GC 停顿。在数值循环场景下，稳定达到 <em>原生代码 70%~90%</em> 的速度。' },
      { t: 'ul', items: [
        '解析时间：WASM 模块解析比等体积 JS 快一个数量级',
        '内存布局：线性内存连续分配，缓存命中率高',
        '可预测性：无 JIT 去优化（Deopt）带来的性能悬崖'
      ] },
      { t: 'h2', x: '二、Rust 侧代码：批量打水印' },
      { t: 'code', lang: 'rust', code: '// lib.rs — 批量像素混合，纯内存操作\n#[wasm_bindgen]\npub fn stamp(pixels: &mut [u8], logo: &[u8], x: usize, y: usize) {\n    for row in 0..LOGO_H {\n        for col in 0..LOGO_W {\n            let pi = ((y + row) * W + x + col) * 4;\n            let li = (row * LOGO_W + col) * 4;\n            let a = logo[li + 3] as f32 / 255.0;\n            pixels[pi]     = blend(pixels[pi], logo[li], a);\n            pixels[pi + 1] = blend(pixels[pi + 1], logo[li + 1], a);\n            pixels[pi + 2] = blend(pixels[pi + 2], logo[li + 2], a);\n        }\n    }\n}' },
      { t: 'h2', x: '三、JS 侧桥接与内存传递' },
      { t: 'code', lang: 'javascript', code: 'import init, { stamp } from \'./pkg/wasm_stamp.js\';\n\nawait init();\nconst img = await loadImage(\'/photo.png\');\nconst data = ctx.getImageData(0, 0, img.width, img.height);\n\n// 直接把 ImageData 的 buffer 交给 WASM，零拷贝\nstamp(new Uint8Array(wasmMemory.buffer, data.data.byteOffset, data.data.byteLength),\n      logoBytes, 32, 32);\nctx.putImageData(data, 0, 0);' },
      { t: 'quote', x: '踩坑记录：SharedArrayBuffer 需要 COOP/COEP 响应头，本地开发用 vite 插件一键注入，别手改 nginx 折腾半天。' },
      { t: 'h2', x: '四、什么时候不该用 WASM' },
      { t: 'p', x: 'DOM 操作、网络请求、字符串处理交给 JS。WASM 的主场是<em>纯计算</em>。在两者之间频繁传递复杂数据结构，序列化开销会吃掉全部收益。' },
      { t: 'img', seed: 4, alt: 'WASM 性能对比柱状图' },
      { t: 'p', x: '一句话总结：<strong>JS 是指挥官，WASM 是特种兵</strong>。让专业的做专业的事，性能与工程效率才能兼得。' }
    ]
  });

  A.push({
    id: 'a005',
    title: '深入浅出 Vue3 响应式系统：Proxy 的魔法',
    abbr: 'srqcv3xysxtProxymf',
    summary: '从 Object.defineProperty 的历史局限讲到 Proxy 的完整拦截矩阵，再手写一个 60 行的迷你响应式引擎，彻底搞懂 Vue3 响应式的每一行代码。',
    author: '凌星Nova', category: '前端开发',
    tags: ['Vue', '源码', 'JavaScript'],
    cover: 'linear-gradient(135deg,#10b981,#3b82f6)',
    publishTime: '2025-11-06 08:30:00', updateTime: '2025-11-08 17:22:00',
    views: 9800, likes: 1870, favorites: 356, pinned: false,
    content: [
      { t: 'p', x: '面试聊到 Vue3 响应式，十个人有九个会说"Proxy 替代了 defineProperty"，但能讲清楚<em>为什么非换不可</em>的不到三个。这篇文章把这件事彻底讲透。' },
      { t: 'h2', x: '一、defineProperty 的三宗罪' },
      { t: 'ul', items: [
        '无法监听属性增删：新增 key 必须手动 $set，心智负担大',
        '无法原生监听数组下标赋值与 length 修改，Vue2 不得不重写数组原型方法',
        '初始化必须递归遍历所有属性，大对象首屏开销显著'
      ] },
      { t: 'h2', x: '二、Proxy 的拦截矩阵' },
      { t: 'p', x: 'Proxy 在<strong>对象层面</strong>部署陷阱（trap），而不是属性层面。get / set / deleteProperty / has / ownKeys 五个陷阱协同，天然覆盖增删改查与遍历。' },
      { t: 'code', lang: 'javascript', code: 'function reactive(target) {\n  return new Proxy(target, {\n    get(t, key, receiver) {\n      track(t, key);                    // 收集：谁在读我\n      const res = Reflect.get(t, key, receiver);\n      // 惰性深层代理：读到哪里代理到哪里，首屏开销骤降\n      return typeof res === \'object\' && res !== null\n        ? reactive(res) : res;\n    },\n    set(t, key, val, receiver) {\n      const old = t[key];\n      const ok = Reflect.set(t, key, val, receiver);\n      if (old !== val) trigger(t, key); // 派发：通知所有读者\n      return ok;\n    },\n    deleteProperty(t, key) {\n      const ok = Reflect.deleteProperty(t, key);\n      trigger(t, key);\n      return ok;\n    }\n  });\n}' },
      { t: 'h2', x: '三、60 行迷你响应式引擎' },
      { t: 'p', x: '把 track / trigger / effect 三个核心函数写出来，你就拥有了一个玩具版 Vue3。核心数据结构：<strong>targetMap → depsMap → dep(Set)</strong> 三层嵌套。' },
      { t: 'code', lang: 'javascript', code: 'const targetMap = new WeakMap();\nlet activeEffect = null;\n\nfunction track(target, key) {\n  if (!activeEffect) return;\n  let depsMap = targetMap.get(target);\n  if (!depsMap) targetMap.set(target, (depsMap = new Map()));\n  let dep = depsMap.get(key);\n  if (!dep) depsMap.set(key, (dep = new Set()));\n  dep.add(activeEffect);\n}\n\nfunction trigger(target, key) {\n  const dep = targetMap.get(target)?.get(key);\n  if (dep) [...dep].forEach(fn => {\n    // 支持 computed 链式调度：先跑调度器再执行副作用\n    fn.scheduler ? fn.scheduler(fn) : fn();\n  });\n}\n\nfunction effect(fn, options = {}) {\n  const run = () => { activeEffect = run; fn(); };\n  run.scheduler = options.scheduler;\n  run();\n  return run;\n}' },
      { t: 'h2', x: '四、ref 为什么需要 .value' },
      { t: 'p', x: 'Proxy 只能代理对象，基础类型（number / string）在 JS 里按值传递，无从拦截。ref 用<em>一个带 getter/setter 的类实例包装</em>，把值访问变成属性访问，这才是 .value 存在的根本原因。' },
      { t: 'quote', x: '一句话总结：reactive 解决"对象怎么被代理"，ref 解决"值怎么被代理"，两者合体才是完整的 Vue3 响应式。' },
      { t: 'img', seed: 5, alt: 'Vue3 响应式数据流示意图' },
      { t: 'p', x: '把这段迷你引擎复制到控制台里跑一遍，你会对响应式产生完全不同的手感。下一篇我们聊 Vue3.6 编译器优化：Vapor Mode。' }
    ]
  });

  A.push({
    id: 'a006',
    title: 'React Server Components 架构思考：服务端组件改变了什么',
    abbr: 'ReactServerComponentsjgsikaofuwgqlm',
    summary: 'RSC 不是 SSR 的翻版，而是组件边界的重新划分。本文从数据流、打包体积、心智模型三个角度，分析 RSC 带来的真实收益与代价。',
    author: '苏晚晴', category: '前端开发',
    tags: ['React', '架构'],
    cover: 'linear-gradient(135deg,#6366f1,#0ea5e9)',
    publishTime: '2025-10-09 13:08:00', updateTime: '2025-10-11 10:02:00',
    views: 6650, likes: 1120, favorites: 218, pinned: false,
    content: [
      { t: 'p', x: 'React Server Components（RSC）发布多年，讨论热度不减。但很多人依然把它误解为"另一个 SSR"。本文用三个灵魂拷问帮你建立正确认知。' },
      { t: 'h2', x: '一、拷问一：SSR 与 RSC 的本质区别' },
      { t: 'p', x: 'SSR 是<strong>渲染时机的改变</strong>——HTML 在服务端提前生成，但组件依然全量在客户端水合。RSC 是<em>组件运行位置的划分</em>——Server Component 的代码永远不会被发送到浏览器。' },
      { t: 'ul', items: [
        'SSR：同一份代码，跑两次（服务端渲染 + 客户端水合）',
        'RSC：两份代码，各跑各的（服务端组件不出网，客户端组件不进网）',
        '组合：RSC 输出的 UI 里可以嵌入 Client Component 的插槽'
      ] },
      { t: 'h2', x: '二、拷问二：到底省了什么' },
      { t: 'p', x: '省的是<strong>"数据到 UI 的搬运成本"</strong>。一个 Markdown 渲染组件在客户端方案里要发送 marked + highlight.js 约 90KB；在 RSC 里渲染完成后只发送约 12KB 的序列化结果。' },
      { t: 'code', lang: 'jsx', code: '// Server Component：只在服务端执行\nasync function Article({ id }) {\n  const post = await db.posts.find(id);   // 直接访问数据库，无需 API 层\n  const html = await renderMarkdown(post.body);\n  return (\n    <article>\n      <h1>{post.title}</h1>\n      <div dangerouslySetInnerHTML={{ __html: html }} />\n      <LikeButton postId={id} />   {/* Client Component 插槽 */}\n    </article>\n  );\n}' },
      { t: 'h2', x: '三、拷问三：代价是什么' },
      { t: 'p', x: '代价是<em>心智模型的割裂</em>。Server / Client 组件边界一旦混淆，就会出现"在服务端组件里用 useState"这类报错。团队需要约定：' },
      { t: 'ol', items: [
        '数据获取、密钥操作、大体积渲染逻辑 → Server',
        '交互状态、浏览器 API、事件处理 → Client',
        '两者之间只通过 props 传递可序列化数据'
      ] },
      { t: 'quote', x: '我的判断：RSC 适合内容型与电商型站点；重交互的编辑器、白板类应用，Client 为主仍然是正解。' },
      { t: 'img', seed: 6, alt: 'RSC 组件边界示意图' },
      { t: 'p', x: '架构没有银弹，只有权衡。希望这三个拷问能帮你在技术评审时快速判断 RSC 是否适合你的项目。' }
    ]
  });

  A.push({
    id: 'a007',
    title: 'Node.js 集群与负载均衡：从单核到万级并发',
    abbr: 'Nodejsjqyfzjhcdgfwj',
    summary: 'Node 单线程是特性也是枷锁。本文从 cluster 模块讲起，到 PM2 集群守护、Nginx 反向代理，最后压测验证万级并发下的最优配置。',
    author: 'Kite', category: '后端架构',
    tags: ['Node.js', '后端', '性能'],
    cover: 'linear-gradient(135deg,#334155,#22d3ee)',
    publishTime: '2025-08-21 11:40:00', updateTime: '2025-08-23 16:35:00',
    views: 5440, likes: 930, favorites: 174, pinned: false,
    content: [
      { t: 'p', x: '一个 8 核服务器上的 Node 服务如果只跑单进程，等于<em>主动放弃 87.5% 的算力</em>。这篇文章讲清楚怎么把单核服务扩展成集群。' },
      { t: 'h2', x: '一、cluster：官方的多进程方案' },
      { t: 'code', lang: 'javascript', code: 'const cluster = require(\'node:cluster\');\nconst http = require(\'node:http\');\nconst CPUS = require(\'node:os\').cpus().length;\n\nif (cluster.isPrimary) {\n  console.log(`主进程 ${process.pid} 启动，派生 ${CPUS} 个工作进程`);\n  for (let i = 0; i < CPUS; i++) cluster.fork();\n  // 工作进程异常退出：指数退避重启，防止雪崩\n  cluster.on(\'exit\', (worker, code, signal) => {\n    console.log(`工作进程 ${worker.process.pid} 退出 (${signal || code})`);\n    setTimeout(() => cluster.fork(), Math.random() * 2000);\n  });\n} else {\n  http.createServer((req, res) => {\n    res.end(`handled by worker ${process.pid}\\n`);\n  }).listen(3000);\n}' },
      { t: 'h2', x: '二、负载是怎么分发的' },
      { t: 'p', x: 'cluster 底层使用 <strong>round-robin</strong>（除 Windows 外默认）由主进程统一 accept 连接再分发，避免惊群。这正是它比"每个进程各 listen 一次"更稳的原因。' },
      { t: 'h2', x: '三、有状态服务的会话难题' },
      { t: 'p', x: '多进程意味着内存不共享，<em>内存 Session 立即失效</em>。三条出路：粘性会话（ip_hash）、集中式存储（Redis）、无状态 Token（JWT）。生产环境推荐 JWT + Redis 黑名单组合。' },
      { t: 'h2', x: '四、压测数据说话' },
      { t: 'ul', items: [
        '单进程：约 2,400 QPS，CPU 单核打满',
        '8 进程集群：约 15,800 QPS，各核均衡 85%',
        '加 Nginx upstream + keepalive 后：约 19,200 QPS'
      ] },
      { t: 'quote', x: '注意：进程数并非越多越好。超过物理核数后上下文切换开销反噬吞吐，8 核机器开 10~12 进程是经验上限。' },
      { t: 'img', seed: 7, alt: '集群压测对比图' },
      { t: 'p', x: '集群化的最后一块拼图是日志聚合与优雅退出（SIGTERM 后停止 accept、处理完存量请求再退出），这些细节我们下篇展开。' }
    ]
  });

  A.push({
    id: 'a008',
    title: '大语言模型微调指南：LoRA 的原理与工程实践',
    abbr: 'dyyyxwtzZNLoRAylgcsgj',
    summary: '显存不够、数据不多，还想让大模型学会你的业务黑话？LoRA 是当下性价比最高的答案。本文拆解低秩适配的数学直觉，并给出可复现的训练配置。',
    author: '凌星Nova', category: '人工智能',
    tags: ['AI', '大模型', '深度学习'],
    cover: 'linear-gradient(135deg,#a855f7,#ec4899)',
    publishTime: '2025-12-01 09:00:00', updateTime: '2025-12-03 22:10:00',
    views: 15200, likes: 3200, favorites: 680, pinned: false,
    content: [
      { t: 'p', x: '全量微调一个 7B 模型需要约 60GB 显存起步，而 <strong>LoRA（Low-Rank Adaptation）</strong>把这件事压缩到一张 24G 消费级显卡就能完成。它是如何做到的？' },
      { t: 'h2', x: '一、核心直觉：权重更新是低秩的' },
      { t: 'p', x: '微调时权重变化量 ΔW 的"信息量"远小于 W 本身。LoRA 假设 ΔW 可以分解为两个瘦长矩阵的乘积：<em>ΔW ≈ B × A</em>，其中 B 是 d×r、A 是 r×k，r 远小于 d。' },
      { t: 'ul', items: [
        '原权重 W 冻结不训练，只训练 A、B 两个小矩阵',
        '参数量从 d×k 骤降到 (d+k)×r，7B 模型可训练参数占比约 0.2%',
        '推理时 BA 可合并回 W，零额外延迟'
      ] },
      { t: 'code', lang: 'python', code: 'import torch, torch.nn as nn\n\nclass LoRALinear(nn.Module):\n    def __init__(self, original: nn.Linear, r: int = 8, alpha: int = 16):\n        super().__init__()\n        self.original = original\n        for p in self.original.parameters():\n            p.requires_grad = False          # 冻结原权重\n        self.A = nn.Parameter(torch.randn(r, original.in_features) * 0.01)\n        self.B = nn.Parameter(torch.zeros(original.out_features, r))  # B 置零\n        self.scaling = alpha / r\n\n    def forward(self, x):\n        return self.original(x) + (x @ self.A.T @ self.B.T) * self.scaling' },
      { t: 'h2', x: '二、实战配置：一份可复现的清单' },
      { t: 'ol', items: [
        '基座选择：优先选官方明确允许商用的模型，确认 License 条款',
        '数据规模：垂直领域 2k~10k 条高质量样本即可显著改变行为',
        '秩与 alpha：r=8~32 起步，alpha 取 r 的 2 倍，过大会过拟合',
        '学习率：LoRA 用 1e-4 量级，是全量微调的 10 倍左右',
        '目标模块：q_proj/v_proj 优先，效果不足再扩展到 k/o/gate'
      ] },
      { t: 'h2', x: '三、评估：别只看 loss' },
      { t: 'p', x: 'loss 下降不代表能力提升，可能只是<em>背诵了训练集</em>。务必构建人工评审集：业务真题 50 条 + 干扰题 20 条，双盲打分对比基座模型。' },
      { t: 'quote', x: '血泪教训：某次把客服话术调得"太礼貌"，模型开始对所有投诉道歉而不解决问题。评估集里一定要有对抗样本。' },
      { t: 'img', seed: 8, alt: 'LoRA 训练损失曲线图' },
      { t: 'p', x: 'LoRA 之后还有 QLoRA、DoRA 等演进，但"低秩适配"的思想内核是统一的：<strong>用最小的可训练参数撬动最大的行为改变</strong>。' }
    ]
  });

  w.NOVA_DATA.articles1 = A;
})(window);
