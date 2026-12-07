/* ============================================================
   NOVA BLOG - 模拟数据分片 1/3 (data/articles1.js)
   内容：NOVA_IMG 插画生成器 + 文章 a001 ~ a008
   说明：
   - 全站数据挂载在全局 NOVA_DATA 命名空间，三个分片按序加载合并
   - 文章 schema：{id,title,abbr,category,tags,author,publishTime,
     updateTime,reads,likes,favs,pinned,cover,excerpt,content[]}
   - content 块类型：p/h2/h3/quote/ul/ol/code/img
   - abbr 为标题拼音首字母简拼（搜索"简拼模式"匹配依据）
   ============================================================ */
(function (w) {
  'use strict';
  var ND = (w.NOVA_DATA = w.NOVA_DATA || {});

  /* ============================================================
     NOVA_IMG(seed) - 科幻风 SVG 插画生成器
     输入种子字符串，确定性输出一张 data URI 矢量插画：
     - 哈希种子推导主色相，同一 seed 永远生成同一张图（可离线缓存）
     - 构图元素：渐变深空底、星点阵、轨道环、发光核心、网格地平线
     ============================================================ */
  w.NOVA_IMG = function (seed) {
    // 字符串哈希：逐字符累积，无符号右移保证 32 位正整数（避免符号位干扰）
    var h = 2166136261;
    var s = String(seed || 'nova');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    var hue = h % 360;                 // 主色相 0~359
    var hue2 = (hue + 46) % 360;       // 辅色相（色板内偏移）
    var starN = 18 + (h >>> 4) % 14;   // 星点数量 18~31
    var cx = 200 + ((h >>> 7) % 400);  // 发光核心 x 坐标
    var cy = 120 + ((h >>> 11) % 130); // 发光核心 y 坐标

    // 星点：伪随机散布（同一 h 输出稳定）
    var stars = '';
    for (var k = 0; k < starN; k++) {
      var sx = ((h * (k + 3)) >>> 3) % 800;
      var sy = ((h * (k + 7)) >>> 5) % 450;
      var sr = 0.6 + (((h * (k + 11)) >>> 6) % 18) / 10;
      var so = (0.25 + (((h * (k + 13)) >>> 4) % 60) / 100).toFixed(2);
      stars += "<circle cx='" + sx + "' cy='" + sy + "' r='" + sr + "' fill='hsla(" + ((hue + k * 37) % 360) + ",90%,75%," + so + ")'/>";
    }

    var svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'>" +
      "<defs>" +
      "<linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='hsl(" + hue + ",55%,9%)'/>" +
      "<stop offset='0.55' stop-color='hsl(" + hue2 + ",60%,13%)'/>" +
      "<stop offset='1' stop-color='hsl(" + hue + ",70%,6%)'/>" +
      "</linearGradient>" +
      "<radialGradient id='core' cx='0.5' cy='0.5' r='0.5'>" +
      "<stop offset='0' stop-color='hsla(" + hue + ",100%,80%,0.95)'/>" +
      "<stop offset='0.35' stop-color='hsla(" + hue2 + ",95%,65%,0.5)'/>" +
      "<stop offset='1' stop-color='hsla(" + hue2 + ",95%,60%,0)'/>" +
      "</radialGradient>" +
      "</defs>" +
      "<rect width='800' height='450' fill='url(#bg)'/>" +
      stars +
      // 网格地平线：透视消失感
      "<g stroke='hsla(" + hue + ",80%,60%,0.10)' stroke-width='1'>" +
      "<path d='M0 340 H800 M0 372 H800 M0 404 H800 M0 436 H800'/>" +
      "<path d='M100 300 V450 M250 300 V450 M400 300 V450 M550 300 V450 M700 300 V450'/>" +
      "</g>" +
      // 发光核心与轨道环
      "<circle cx='" + cx + "' cy='" + cy + "' r='150' fill='url(#core)'/>" +
      "<circle cx='" + cx + "' cy='" + cy + "' r='62' fill='none' stroke='hsla(" + hue2 + ",95%,70%,0.85)' stroke-width='1.6' stroke-dasharray='260 120'/>" +
      "<circle cx='" + cx + "' cy='" + cy + "' r='96' fill='none' stroke='hsla(" + hue + ",90%,65%,0.45)' stroke-width='1' stroke-dasharray='8 14'/>" +
      "<circle cx='" + cx + "' cy='" + cy + "' r='10' fill='hsl(" + hue2 + ",95%,72%)'/>" +
      // 光带点缀
      "<path d='M0 " + (392 - ((h >>> 9) % 40)) + " Q400 " + (330 - ((h >>> 6) % 60)) + " 800 " + (388 - ((h >>> 8) % 40)) + "' fill='none' stroke='hsla(" + ((hue + 180) % 360) + ",95%,65%,0.5)' stroke-width='2'/>" +
      "</svg>";
    // data URI 输出：SVG 走 encodeURIComponent 后内联，离线零请求
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  /* ============================================================
     文章数据 a001 ~ a008
     ============================================================ */
  ND.articles1 = [
    {
      id: "a001", pinned: true,
      title: "2026 前端工程化全景：从 Monorepo 到 AI 辅助研发",
      abbr: "2026 qd gch qj cmr dz ai fzyf",
      category: "前端工程化", tags: ["工程化", "构建工具", "AI"],
      author: "Nova",
      publishTime: "2026-11-20 10:24:00", updateTime: "2026-11-28 21:40:00",
      reads: 48230, likes: 3261, favs: 1874,
      cover: "linear-gradient(135deg,#0ea5e9,#6366f1,#a855f7)",
      excerpt: "一篇文章讲透 2026 年前端工程化的完整图景：Monorepo 的成熟范式、构建链路的极致优化、以及 AI 如何深度嵌入研发全流程。",
      content: [
        { t: "p", x: "工程化是前端从「页面切片」走向「软件工程」的分水岭。2026 年，一个成熟团队的工程化体系早已不止是打包工具选型，而是一整套覆盖<strong>代码组织、质量守护、构建发布、效能度量</strong>的立体架构。" },
        { t: "h2", x: "一、Monorepo：大前端仓的成熟范式" },
        { t: "p", x: "当业务线超过三条、共享组件超过五十个，多仓库的依赖同步成本会指数级上涨。Monorepo 用单一仓库收敛所有包，配合按需构建与远程缓存，CI 时间可以稳定压缩在十分钟内。" },
        { t: "ul", items: [
          "任务编排：按依赖图调度构建顺序，未变更的子树直接命中缓存跳过",
          "远程缓存：团队共享构建产物，新成员首次 CI 也能秒级完成",
          "版本策略：changesets 管理发版，内部包走 workspace 协议实时联动"
        ] },
        { t: "h2", x: "二、构建链路：从秒级到毫秒级的执念" },
        { t: "p", x: "原生语言重写工具链的红利已经完全释放。开发态用原生 ESM 按需编译，生产态用 Rust 系打包器输出高度优化的静态资源，两端各取所长。" },
        { t: "code", lang: "javascript", code: "// 按需编译：浏览器请求哪个模块，服务端就编译哪个\nexport default defineConfig({\n  dev: { esbuildTarget: 'es2022' },\n  build: {\n    target: 'baseline-widely-available',\n    reportCompressedSize: true,\n    rollupOptions: { output: { manualChunks: chunkSplit } }\n  }\n});" },
        { t: "h3", x: "分包策略的三个原则" },
        { t: "ol", items: [
          "路由级代码分割是底线，首屏只携带当前页面需要的模块",
          "高频共用的基础库合并为 vendor chunk，提升长缓存命中率",
          "体积超过 150KB 的懒加载块继续二分，避免下载抖动"
        ] },
        { t: "quote", x: "工程化的终极目标不是炫技，而是让每一个工程师都能在十秒内获得可运行的反馈回路。" },
        { t: "h2", x: "三、AI 辅助研发：从补全到接管" },
        { t: "p", x: "AI 在研发流程中的角色经历了三级跳：补全单行代码 → 生成完整函数 → <strong>接管整个需求的多文件改动</strong>。2026 年的主流工作流是：需求描述拆解为任务清单，AI 逐任务产出变更，人类负责评审与架构把关。" },
        { t: "img", seed: "engineering-2026", alt: "前端工程化全景示意图" },
        { t: "p", x: "落地 AI 研发助手的三条经验：先给足上下文（规范文档、组件 API、历史实现），再约束输出边界（测试必须通过、类型必须完备），最后用指标度量收益（评审通过率、返工率）。" },
        { t: "h2", x: "四、质量守护：把规范变成机器可执行" },
        { t: "p", x: "口头规范等于没有规范。所有约定都应该沉淀为 lint 规则、commit 校验、CI 门禁，让机器替人值守。" },
        { t: "p", x: "结语：工程化的尽头是「确定性」——确定构建产物可预期、确定质量红线不被突破、确定新人一周内就能交付。这也是我们持续投入它的全部理由。" }
      ]
    },
    {
      id: "a002", pinned: false,
      title: "深入浏览器渲染管线：一帧画面的奇幻漂流",
      abbr: "srllh xlgyq yz hd dqhpl",
      category: "性能优化", tags: ["浏览器", "渲染引擎", "性能优化"],
      author: "Nova",
      publishTime: "2026-10-18 20:05:00", updateTime: "2026-10-25 09:12:00",
      reads: 31872, likes: 2418, favs: 1502,
      cover: "linear-gradient(135deg,#06b6d4,#3b82f6,#8b5cf6)",
      excerpt: "从 HTML 字符串到屏幕像素，一帧画面要穿越解析、样式、布局、绘制、合成五道关卡。理解这条管线，才能写出浏览器最爱的代码。",
      content: [
        { t: "p", x: "用户输入 URL 后的 300 毫秒里，浏览器完成了一场精密的接力赛。<strong>渲染管线</strong>的每个环节都是优化的切入点，这篇我们逐站拆解。" },
        { t: "h2", x: "第一站：解析与对象建模" },
        { t: "p", x: "HTML 被流式解析为 DOM 树，CSS 被解析为 CSSOM。两者相遇后生成渲染树——注意 <code>display:none</code> 的节点不会进入渲染树，而 <code>visibility:hidden</code> 会保留占位。" },
        { t: "h2", x: "第二站：样式计算与布局" },
        { t: "p", x: "样式计算把选择器匹配结果合成最终 computed style；布局阶段递归计算每个节点的几何信息。强制同步布局（读写交错）是长任务的头号来源。" },
        { t: "code", lang: "javascript", code: "// 反例：循环里读写交替，触发 N 次强制同步布局\nitems.forEach(item => {\n  item.style.width = box.offsetWidth + 'px'; // 读\n  list.appendChild(item);                    // 写\n});\n\n// 正解：批量读、批量写，布局只算一次\nconst w = box.offsetWidth;\nconst frag = document.createDocumentFragment();\nitems.forEach(item => {\n  item.style.width = w + 'px';\n  frag.appendChild(item);\n});\nlist.appendChild(frag);" },
        { t: "h2", x: "第三站：绘制与合成" },
        { t: "p", x: "绘制生成指令列表，分块后交给光栅化线程；合成线程把图层纹理合成最终画面。<strong>只触发合成的属性（transform/opacity）</strong>可以完全绕过主线程，这是滚动动画 60fps 的核心秘密。" },
        { t: "ul", items: [
          "will-change 不是万能钥匙，滥用会吞掉大量显存",
          "动画优先用 transform 与 opacity，避免触发布局的属性",
          "长列表用 content-visibility 让视口外内容跳过渲染"
        ] },
        { t: "quote", x: "性能优化的第一性原理：让 CPU 少干活，让 GPU 干它擅长的活。" },
        { t: "img", seed: "render-pipeline", alt: "浏览器渲染管线示意图" },
        { t: "h2", x: "第四站：性能度量闭环" },
        { t: "p", x: "PerformanceObserver 监听 longtask 与 event-timing，配合 Performance 面板的火焰图，定位卡顿来源后回归管线找答案。" },
        { t: "p", x: "一帧画面的漂流结束了。下次写代码时，不妨想象像素穿越管线的旅程——你会更清楚每一行样式的代价。" }
      ]
    },
    {
      id: "a003", pinned: false,
      title: "CSS 容器查询实战：组件真正意义上的自适应",
      abbr: "css rqcxs zj zsy dsz",
      category: "视觉特效", tags: ["CSS", "响应式设计", "组件化"],
      author: "Nova",
      publishTime: "2026-09-02 14:30:00", updateTime: "2026-09-10 11:00:00",
      reads: 22451, likes: 1783, favs: 968,
      cover: "linear-gradient(135deg,#f472b6,#a855f7,#6366f1)",
      excerpt: "媒体查询只能看视口，容器查询让组件看自己的父容器。一次编写，卡片在任何插槽里都呈现最佳形态，响应式组件的时代正式到来。",
      content: [
        { t: "p", x: "过去十年，响应式组件一直是个伪命题：媒体查询盯着视口，组件却活在千变万化的插槽里。<strong>容器查询</strong>把观测点从视口拉回到组件自身，这才是真正的组件自适应。" },
        { t: "h2", x: "基础用法：三行启用" },
        { t: "code", lang: "css", code: "/* 声明宿主为尺寸容器 */\n.card-slot { container-type: inline-size; }\n\n/* 组件按容器宽度切换布局 */\n@container (min-width: 480px) {\n  .article-card { display: grid; grid-template-columns: 220px 1fr; }\n}\n@container (max-width: 479px) {\n  .article-card { display: flex; flex-direction: column; }\n}" },
        { t: "h2", x: "命名容器与级联策略" },
        { t: "p", x: "一个页面可以有多个容器，用 <code>container-name</code> 命名后，样式可以精确指定观测对象，避免嵌套容器的误命中。" },
        { t: "h3", x: "实战：侧栏卡片与全宽卡片的同构" },
        { t: "p", x: "本站的文章卡片就是容器查询的受益者：同一份组件代码，在首页主栏渲染为横向大卡，拖进侧栏后自动折叠为紧凑纵排，<strong>零 JavaScript 参与</strong>。" },
        { t: "ul", items: [
          "container-type: inline-size 只跟踪宽度，开销最小优先使用",
          "size 会同时跟踪高度，但宿主必须自己撑起高度，慎用",
          "容器查询单位 cqw/cqh 可实现随容器缩放的流式排版"
        ] },
        { t: "quote", x: "好的响应式不是适配屏幕，而是适配容身之所。" },
        { t: "img", seed: "container-query", alt: "容器查询布局切换示意" },
        { t: "h2", x: "兼容与降级" },
        { t: "p", x: "2026 年容器查询已全绿。需要兼容老内核时，用 <code>@supports not (container-type: inline-size)</code> 回退媒体查询方案即可。" },
        { t: "p", x: "把观测点还给组件本身，是 CSS 架构近十年最优雅的一次升级。你的组件库值得立刻迁移。" }
      ]
    },
    {
      id: "a004", pinned: false,
      title: "大模型本地部署指南：消费级显卡跑满 70B 参数",
      abbr: "wdx bdbss znfj xk pdm 70b cs",
      category: "人工智能", tags: ["AI", "大模型", "Node.js"],
      author: "Nova",
      publishTime: "2026-07-26 09:00:00", updateTime: "2026-08-02 19:45:00",
      reads: 40127, likes: 2954, favs: 2210,
      cover: "linear-gradient(135deg,#22d3ee,#10b981,#84cc16)",
      excerpt: "量化、稀疏、显存交换三管齐下，24GB 显存也能流畅推理 70B 大模型。附完整部署脚本与压测数据，从下载到对外服务只需二十分钟。",
      content: [
        { t: "p", x: "云上 API 按需付费很方便，但数据出境、限流、成本三座大山始终在。本地部署的门槛在 2026 年已经被量化技术击穿——<strong>一张消费级显卡就能承载 70B 推理</strong>。" },
        { t: "h2", x: "一、量化：用精度换显存的权衡术" },
        { t: "p", x: "FP16 权重占 140GB，Q4 量化后压到 40GB 以内，损失的质量对大多数任务可以忽略。经验法则：代码与数学任务保守用 Q5，对话创作 Q4 足够。" },
        { t: "code", lang: "bash", code: "# 拉取量化模型并启动 OpenAI 兼容服务\nllama-server \\\n  -hf deepseek-ai/DeepSeek-R1-Distill-Qwen-70B-GGUF:Q4_K_M \\\n  --n-gpu-layers 999 \\\n  --flash-attn \\\n  --cache-type-k q8_0 \\\n  --port 8300" },
        { t: "h2", x: "二、显存预算：一张表算清楚" },
        { t: "ul", items: [
          "权重：Q4 下约 0.55GB / B 参数，70B 约 39GB",
          "KV 缓存：与上下文长度线性相关，32K 上下文约 6GB（q8_0）",
          "激活与缓冲：预留 2~3GB，长上下文场景上调"
        ] },
        { t: "p", x: "24GB 显卡装不下 39GB 权重？两条路：<strong>CPU + GPU 混合推理</strong>把专家层卸载到内存，或开稀疏激活——MoE 架构每 token 只激活 8~12% 的参数，实际显存需求远小于 dense 模型。" },
        { t: "h2", x: "三、工程化：把推理服务接进前端" },
        { t: "p", x: "推理框架暴露 OpenAI 兼容接口后，前端接入零成本。配合 SSE 流式输出，首字延迟可以压到 400ms 内。" },
        { t: "code", lang: "javascript", code: "// 前端流式消费：逐 token 渲染，体感延迟极低\nconst res = await fetch('http://127.0.0.1:8300/v1/chat/completions', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ stream: true, messages })\n});\nconst reader = res.body.getReader();\nconst decoder = new TextDecoder();\nwhile (true) {\n  const { done, value } = await reader.read();\n  if (done) break;\n  appendToken(parseSSE(decoder.decode(value)));\n}" },
        { t: "quote", x: "把模型搬到自己的机器上，AI 才从服务变成基础设施。" },
        { t: "img", seed: "local-llm", alt: "本地大模型部署架构图" },
        { t: "p", x: "压测参考：70B Q4 MoE 模型在 4090 上预填充 1800 tokens/s，解码 38 tokens/s，并发 4 路无压力。完整脚本见文末仓库链接。" }
      ]
    },
    {
      id: "a005", pinned: false,
      title: "WebGPU 入门：用计算着色器跑一百万粒子",
      abbr: "webgpu rm ys jsfzq pb ybw lh zl",
      category: "视觉特效", tags: ["WebGL", "Canvas", "动效设计"],
      author: "Nova",
      publishTime: "2026-06-15 16:20:00", updateTime: "2026-06-22 10:10:00",
      reads: 18934, likes: 1522, favs: 876,
      cover: "linear-gradient(135deg,#fb923c,#f43f5e,#a855f7)",
      excerpt: "Canvas 2D 画一千个粒子就喘，WebGPU 用计算着色器驱动一百万粒子依然满帧。这不是黑魔法，只是一次正确的范式迁移。",
      content: [
        { t: "p", x: "粒子系统的瓶颈从来不是绘制，而是<strong>每帧更新一百万份位置状态</strong>。CPU 串行更新是死路，把物理模拟搬进 GPU 并行单元才是正解。" },
        { t: "h2", x: "一、范式转变：数据不动，代码动" },
        { t: "p", x: "CPU 时代我们循环遍历数据；GPU 时代我们把数据铺进显存，写一段在每条数据上并行执行的代码。粒子的位置、速度、寿命各占一个 storage buffer。" },
        { t: "code", lang: "javascript", code: "// 计算管线：每帧一次 dispatch，百万粒子并行积分\nconst pipeline = device.createComputePipeline({\n  layout: 'auto',\n  compute: {\n    module: device.createShaderModule({ code: particleSim }),\n    entryPoint: 'main'\n  }\n});\n// WORKGROUPS = 1_000_000 / 64（每工作组 64 线程）\npass.dispatchWorkgroups(15625);" },
        { t: "h2", x: "二、模拟着色器：二十行物理" },
        { t: "code", lang: "wgsl", code: "@group(0) @binding(0) var<storage, read_write> parts: array<Particle>;\n\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) gid: vec3u) {\n  let i = gid.x;\n  if (i >= arrayLength(&parts)) { return; }\n  var p = parts[i];\n  p.vel += vec2f(0.0, 0.02);        // 重力\n  p.vel *= 0.995;                    // 阻尼\n  p.pos += p.vel;                    // 积分\n  if (p.pos.y > 1.0) { p.pos.y = -1.0; p.vel.y *= -0.6; }\n  parts[i] = p;\n}" },
        { t: "h3", x: "渲染侧的配合" },
        { t: "p", x: "渲染管线直接把 storage buffer 当顶点输入（indirect draw），CPU 全程零拷贝。一百万粒子的绘制调用只有一次。" },
        { t: "ul", items: [
          "workgroup size 选 64 的倍数，对齐硬件调度粒度",
          "读写同一个 buffer 必须声明 read_write，并在帧间做屏障同步",
          "降级方案：无 WebGPU 环境时回退 Instanced WebGL2，粒子数砍到 5 万"
        ] },
        { t: "quote", x: "并行思维是前端工程师的下一个必修课：别再问循环多快，要问数据怎么铺。" },
        { t: "img", seed: "webgpu-particles", alt: "WebGPU 百万粒子效果" },
        { t: "p", x: "本站背景粒子是 Canvas 2D 的轻量版（90 个），而文末 demo 链接里运行着 1,048,576 个——同一套数学，两种量级。" }
      ]
    },
    {
      id: "a006", pinned: true,
      title: "给三年后自己的一封信：写代码之外的十种能力",
      abbr: "gsn hzj dyxf x dm zw ds dsnl",
      category: "开发随想", tags: ["职业成长", "阅读笔记"],
      author: "Nova",
      publishTime: "2026-04-28 08:00:00", updateTime: "2026-05-06 22:30:00",
      reads: 52660, likes: 4107, favs: 3063,
      cover: "linear-gradient(135deg,#818cf8,#c084fc,#f472b6)",
      excerpt: "技术会过时，能力不会。复盘六年职业生涯，真正拉开差距的从来不是框架版本号，而是这十种可以被刻意练习的底层能力。",
      content: [
        { t: "p", x: "整理书架时翻到 2020 年的笔记本，扉页写着「今年精通 React」。有点好笑——React 当年的 API 已经废弃一半，但笔记本里记录的<em>读文档的方法、拆解需求的套路</em>至今受用。技术会折旧，能力不会。" },
        { t: "h2", x: "一、把模糊变清晰：定义问题的能力" },
        { t: "p", x: "「这个页面很卡」不是问题，「长列表滚动时每帧超 50ms、主线程被同步布局占满」才是。问题定义的精度，决定了解决方案的上限。" },
        { t: "ol", items: [
          "复现：最小化路径还原问题，写进 bug 单",
          "度量：用数据代替形容词，帧率、耗时、错误率",
          "归因：二分法切变量，别急着改代码",
          "验证：修完必须有回归用例，否则等于没修"
        ] },
        { t: "h2", x: "二、把复杂变简单：抽象与命名" },
        { t: "p", x: "代码是写给人看的。函数名是注释的浓缩，模块边界是团队的默契。判断一个工程师的功力，看他<em>删除</em>了多少代码，比看他写了多少更准。" },
        { t: "quote", x: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand. — Martin Fowler" },
        { t: "h2", x: "三、把孤独变协作：沟通的技术含量" },
        { t: "p", x: "技术方案评审的本质是<em>风险共担</em>。把方案写成「背景-目标-备选-取舍」四段式，让评审人只做选择题，不做问答题。" },
        { t: "h2", x: "四、其余七种能力速览" },
        { t: "ul", items: [
          "定价能力：给需求估时留缓冲，说到做到是信用资产",
          "杠杆能力：写工具、写文档、带新人，让影响力复制",
          "恢复能力：线上事故后的复盘质量，决定下一次的响应速度",
          "学习能力：读一手源码与 RFC，别只消费二手翻译",
          "审美能力：像素级挑剔是工程师的尊严",
          "留白能力：休息不是摸鱼，是给潜意识留编译时间",
          "长期能力：每年沉淀一件「可以吹十年」的作品"
        ] },
        { t: "img", seed: "letter-to-future", alt: "写给未来的信" },
        { t: "p", x: "三年后的我，希望你已经把这十种能力练成了肌肉记忆。别追版本号了，去追那些不会折旧的东西。" }
      ]
    },
    {
      id: "a007", pinned: false,
      title: "Rust + WebAssembly：把热点函数提速四十倍的完整路径",
      abbr: "rust webassembly br rdf tssb sb d wzlj",
      category: "前端工程化", tags: ["WebAssembly", "Rust", "性能优化"],
      author: "Nova",
      publishTime: "2026-03-10 11:40:00", updateTime: "2026-03-18 15:25:00",
      reads: 15308, likes: 1196, favs: 745,
      cover: "linear-gradient(135deg,#f59e0b,#ef4444,#ec4899)",
      excerpt: "不是所有 JS 都值得重写。本文给出一套判断框架：什么样的计算密度值得引入 WASM，以及从编译到测量的全流程实操。",
      content: [
        { t: "p", x: "「用 Rust 重写就快了」是年度最滥竽充数的性能建议。WASM 的收益来自<em>消除 JIT 预热、确定性内存布局、无 GC 停顿</em>——如果你的瓶颈不在计算，重写只会增加复杂度。" },
        { t: "h2", x: "一、值得迁移的三个特征" },
        { t: "ul", items: [
          "计算密集：像素处理、编解码、物理模拟、密码学哈希",
          "热点稳定：函数被高频调用且无 DOM 交互（跨边界调用很贵）",
          "内存可控：数据可以整体驻留 WASM 线性内存，避免频繁搬运"
        ] },
        { t: "h2", x: "二、完整路径：从工具链到测量" },
        { t: "code", lang: "bash", code: "# 1. 安装工具链\ncargo install wasm-pack\n\n# 2. 构建（target 选 web，产物最小）\nwasm-pack build --target web --out-dir src/pkg\n\n# 3. 前端按需加载（浏览器原生支持 ES Module）" },
        { t: "code", lang: "javascript", code: "// 惰性加载：主包零体积增量，用到才下载\nasync function getHasher() {\n  const wasm = await import('./pkg/nova_hash.js');\n  await wasm.default();          // 实例化模块\n  return wasm.hash_bulk;         // 返回热点函数\n}" },
        { t: "h3", x: "跨边界调用的性价比账" },
        { t: "p", x: "JS ↔ WASM 边界单次约 1μs。批量传递永远是王道：一次调用处理一整块 TypedArray，而不是循环调用一百万次单元素接口。" },
        { t: "h2", x: "三、实测数据" },
        { t: "ol", items: [
          "图片高斯滤镜 4096²：JS 920ms → WASM 23ms（40 倍）",
          "CRC32 批量校验 1GB：JS 4.1s → WASM 620ms（6.6 倍）",
          "JSON 解析：不要迁移，原生引擎已高度优化，迁移后反而慢 15%"
        ] },
        { t: "quote", x: "性能优化的纪律：先测量，再假设，后动手。WASM 是手术刀，不是锤子。" },
        { t: "img", seed: "rust-wasm", alt: "WASM 提速路径" },
        { t: "p", x: "把判断框架记下来，下次有人喊「重写提速」时，先问他瓶颈测了吗。" }
      ]
    },
    {
      id: "a008", pinned: false,
      title: "本地优先（Local-first）应用设计：把数据主权还给用户",
      abbr: "bd yx local first yy sj zg hh yhz",
      category: "开发随想", tags: ["架构设计", "IndexedDB", "离线应用"],
      author: "Nova",
      publishTime: "2026-01-22 19:30:00", updateTime: "2026-01-30 13:05:00",
      reads: 12045, likes: 967, favs: 638,
      cover: "linear-gradient(135deg,#34d399,#22d3ee,#3b82f6)",
      excerpt: "断网不可用、加载转圈三秒、隐私条款三万字——云端中心化的代价正在被重新审视。Local-first 是一套完整的设计哲学，而不只是离线缓存。",
      content: [
        { t: "p", x: "Local-first 的信条只有一句：<strong>应用的可玩性与数据的所有权，默认在本地</strong>。网络是增强项而非必需品。本博客就是这一理念的微缩实践——全部交互数据落在浏览器存储里。" },
        { t: "h2", x: "一、存储分层：把数据放对地方" },
        { t: "ul", items: [
          "LocalStorage：小体量偏好配置（主题、字号），同步 API 简单直接",
          "SessionStorage：会话级临时态（访问去重标记），关页即焚",
          "IndexedDB：大体量业务数据（文档、附件），异步事务 + 索引查询",
          "内存缓存：热数据读加速层，写入时穿透落盘"
        ] },
        { t: "h2", x: "二、同步协议： CRDT 让冲突消失" },
        { t: "p", x: "多端编辑的经典难题是冲突合并。CRDT（无冲突复制数据类型）从数学上保证：任意顺序的合并都收敛到同一结果，协同编辑因此不需要中心仲裁。" },
        { t: "code", lang: "javascript", code: "// 一个最小 CRDT 计数器：只增不减，天然无冲突\nfunction increment(counter, nodeId) {\n  counter[nodeId] = (counter[nodeId] || 0) + 1;\n}\nfunction value(counter) {\n  return Object.values(counter).reduce((a, b) => a + b, 0);\n}" },
        { t: "h2", x: "三、隐私与容错的双重红利" },
        { t: "p", x: "数据不出设备，隐私条款可以短一半；服务器宕机，客户端照常工作。本站的点赞、评论、收藏全部持久在 LocalStorage——<em>刷新不丢、关浏览器不丢</em>，就是 Local-first 最朴素的兑现。" },
        { t: "quote", x: "你 clipboard 里的数据都值得一个「仅本地」选项。" },
        { t: "img", seed: "local-first", alt: "Local-first 分层架构" },
        { t: "p", x: "当然，Local-first 不推翻云端——多设备同步、协作、备份仍需要服务器。改变的是主从关系：<strong>本地是 source of truth，云端是复制副本</strong>。" }
      ]
    }
  ];
})(window);
