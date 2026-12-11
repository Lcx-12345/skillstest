/**
 * ============================================================================
 * 模拟业务数据 —— 文章库 / 标签元数据
 * ----------------------------------------------------------------------------
 * 说明：
 * 1. 本项目不依赖后端，所有文章均以静态数据形式内置，页面通过 assets/js/store.js
 *    读取后与本地互动数据（点赞 / 收藏 / 评论）合并渲染。
 * 2. 数据结构保持扁平、可读，方便二次修改或替换为接口返回值。
 * 3. content 采用「区块数组」描述正文，detail.js 中的 renderBlock() 负责渲染，
 *    支持标题、段落、代码、引用、列表、图片等富文本形态。
 * ============================================================================
 */
(function () {
  'use strict';

  /** 作者信息（全站复用） */
  var AUTHOR = {
    name: '凌星',
    en: 'ASTRAL',
    role: '前端工程师 / 视觉 hacker',
    bio: '在深空尽头，记录代码与光的形状。'
  };

  /**
   * 文章数据
   * id        唯一标识（详情页通过 ?id=xxx 访问）
   * abbr      标题简拼，用于搜索「简拼匹配」模式
   * cover     封面图（assets/img 下的本地 SVG，保证离线可用）
   * content   正文区块数组
   */
  var ARTICLES = [
    {
      id: 'a01',
      title: '用 CSS Houdini 重塑加载动画',
      abbr: 'ycsshoudinizsjzdx',
      category: '技术前线',
      tags: ['CSS', '动效', '性能优化'],
      author: AUTHOR,
      date: '2026-11-28 09:30',
      updated: '2026-12-02 21:15',
      cover: 'assets/img/cover-1.svg',
      views: 12840,
      likes: 986,
      collects: 421,
      pinned: true,
      featured: true,
      readMin: 9,
      excerpt:
        '当加载动画不再依赖 GIF 与视频，浏览器底层绘制能力就被真正释放。本文从 Paint API 出发，拆解如何用 Houdini 构建可参数化、可主题化的星云加载器。',
      content: [
        { t: 'p', x: '加载动画长期被视为「装饰品」，但在赛博风格的站点里，它是用户进入世界的第一道门。传统方案要么依赖体积庞大的 GIF，要么叠加多层 DOM 导致主线程抖动。**Houdini 的 Paint API** 让我们把绘制逻辑下沉到浏览器渲染层，动画成本被压到极低。' },
        { t: 'h2', x: '为什么选择 Paint Worklet' },
        { t: 'p', x: 'Paint Worklet 运行在独立的渲染线程，能直接拿到 Canvas 2D 上下文完成绘制。它不会阻塞主线程，也不会因为组件数量增加而线性掉帧。对于一个需要 60fps 常驻的加载器而言，这是决定性的优势。' },
        { t: 'ul', items: ['绘制逻辑与业务逻辑彻底解耦', '可通过 CSS 自定义属性实时调参', '与主题系统天然兼容，无需额外换肤逻辑'] },
        { t: 'code', lang: 'css', x: '.loader {\n  --nebula-hue: 195;\n  --spin-speed: 6s;\n  background: paint(nebula);\n  animation: spin var(--spin-speed) linear infinite;\n}\n\n@keyframes spin {\n  to { transform: rotate(1turn); }\n}' },
        { t: 'p', x: '注意，Paint Worklet 必须在安全上下文中注册。本地 `file://` 打开时它会被浏览器静默跳过，因此我们准备了纯 CSS 的降级方案，保证离线体验完整。' },
        { t: 'h2', x: '降级策略同样重要' },
        { t: 'p', x: '一个成熟的视觉方案应该有两套实现：一套用于能力足够的现代浏览器，另一套保证老版本浏览器依然「能看、能用」。加载动画的价值在于传递等待的确定感，而不是炫技本身。' },
        { t: 'quote', x: '最好的渐进增强，是让用户永远感知不到技术差异。', by: '星云志 · 设计守则' },
        { t: 'h2', x: '性能数据对比' },
        { t: 'p', x: '在 M 系列芯片的笔记本上，同一视觉效果的 DOM 方案平均占用 7.4% CPU，而 Paint Worklet 方案稳定在 1.2% 左右。移动端差距更明显：DOM 方案在滚动时会掉到 42fps，Worklet 方案则维持在 58fps 以上。' },
        { t: 'img', src: 'assets/img/cover-2.svg', alt: '性能对比示意图', cap: '两种加载方案的帧率与 CPU 占用对比（模拟数据）' }
      ]
    },
    {
      id: 'a02',
      title: '从零搭建可维护的前端设计系统',
      abbr: 'cldjkswhdqsjsjxt',
      category: '设计美学',
      tags: ['设计系统', '架构', '工程化'],
      author: AUTHOR,
      date: '2026-11-19 14:00',
      updated: '2026-11-22 10:40',
      cover: 'assets/img/cover-3.svg',
      views: 9620,
      likes: 742,
      collects: 388,
      pinned: true,
      featured: true,
      readMin: 12,
      excerpt:
        '设计系统不是一套组件库，而是一组被团队共同遵守的约束。本文记录从色彩令牌、间距节奏到组件契约的完整落地过程。',
      content: [
        { t: 'p', x: '很多人把设计系统理解为「把按钮做成组件」。真正的难点在于：当业务方提出第十种按钮样式时，你是否有足够的理由说「不」。设计系统的本质是**决策的沉淀**。' },
        { t: 'h2', x: '第一步：定义令牌而不是定义颜色' },
        { t: 'p', x: '`#38e8ff` 不是令牌，`--accent-glow` 才是。令牌描述的是语义，而语义可以在不同主题下映射到不同的具体值。这也是本项目能够一键切换四套主题的根本原因。' },
        { t: 'code', lang: 'css', x: ':root {\n  --bg-base: #05070f;\n  --accent-glow: #38e8ff;\n  --text-primary: #dbe7ff;\n}\n\n[data-theme="light"] {\n  --bg-base: #f4f7fc;\n  --accent-glow: #0891b2;\n  --text-primary: #0f1a2b;\n}' },
        { t: 'h2', x: '第二步：确立间距与节奏' },
        { t: 'p', x: '间距体系采用 4px 基准网格。8 / 12 / 16 / 24 / 32 / 48 六档足以覆盖绝大多数场景。当出现 27px 这样的数值时，说明布局本身有问题，而不是体系不够用。' },
        { t: 'ol', items: ['所有间距必须来自六档基准值', '组件内边距不超过两档', '页面级留白允许使用 64 / 96 扩展值'] },
        { t: 'h2', x: '第三步：写清楚组件的「契约」' },
        { t: 'p', x: '一个按钮组件需要说明：它有哪些状态、在什么场景禁用、点击后是否允许重复触发、失败时如何反馈。把这些写进注释与文档，比多写十个变体更有价值。' },
        { t: 'quote', x: '约束不是限制创造力，而是让创造力集中在该集中的地方。' },
        { t: 'p', x: '最后，设计系统需要版本与迁移策略。任何破坏性变更都应该提供 codemod 或过渡期，而不是一次性推平。' }
      ]
    },
    {
      id: 'a03',
      title: 'Tailwind CSS v3 的原子化设计心法',
      abbr: 'tailwindcssv3dyzshsjxf',
      category: '技术前线',
      tags: ['Tailwind', 'CSS', '设计系统'],
      author: AUTHOR,
      date: '2026-11-08 10:20',
      updated: '2026-11-09 16:05',
      cover: 'assets/img/cover-4.svg',
      views: 8730,
      likes: 655,
      collects: 302,
      pinned: false,
      featured: true,
      readMin: 10,
      excerpt:
        '原子化 CSS 的争议从未停止。本文不谈立场，只谈工程：如何用 Tailwind 构建一个可维护、可主题化、离线可用的前端视觉体系。',
      content: [
        { t: 'p', x: 'Tailwind 不是「不用写 CSS」，而是把样式决策前移到模板层。它真正的收益出现在项目规模变大之后：你不再需要猜测某个类名是否被别处引用。' },
        { t: 'h2', x: '本地构建，而不是 CDN' },
        { t: 'p', x: '生产站点依赖 Play CDN 会让首屏多出一次网络请求，也无法离线运行。本项目通过 Tailwind CLI 预编译，产物是一份静态 CSS 文件，双击 HTML 即可完整呈现。' },
        { t: 'code', lang: 'bash', x: 'npm install -D tailwindcss@3\ntailwindcss -i ./src/input.css -o ./assets/css/tailwind.css --minify' },
        { t: 'h2', x: '原子能力与语义样式分层' },
        { t: 'p', x: '我的做法是：布局、间距、排版交给 Tailwind；色彩、发光、玻璃拟态等强视觉表达封装成语义类。这样既保留了原子化的效率，又避免了类名爆炸。' },
        { t: 'ul', items: ['布局类：flex / grid / gap / max-w-shell', '视觉类：glass-panel / neon-text / glow-border', '状态类：is-active / is-loading / is-disabled'] },
        { t: 'h2', x: '主题切换的正确姿势' },
        { t: 'p', x: '不要在 JS 里拼接大量颜色类名。把颜色抽成 CSS 变量，Tailwind 只负责结构，主题切换只需要改动根节点的 `data-theme` 属性，过渡动画交给 CSS。' },
        { t: 'quote', x: '工具的价值不在于它替你做了多少，而在于它让你少做错多少。' }
      ]
    },
    {
      id: 'a04',
      title: 'Canvas 粒子星云的性能优化笔记',
      abbr: 'canvascslizxyxnyhbj',
      category: '技术前线',
      tags: ['JavaScript', '动效', '性能优化', '可视化'],
      author: AUTHOR,
      date: '2026-10-27 21:40',
      updated: '2026-10-30 09:12',
      cover: 'assets/img/cover-5.svg',
      views: 7140,
      likes: 588,
      collects: 265,
      pinned: false,
      featured: true,
      readMin: 11,
      excerpt:
        '一块全屏 Canvas 常驻动画，如何做到不拖垮低端设备？从粒子数量自适应、离屏渲染到页面可见性暂停，逐项拆解。',
      content: [
        { t: 'p', x: '粒子背景是最容易「过度设计」的地方。刚写完时觉得很酷，用户用半小时后笔记本风扇开始狂转。问题通常不在 Canvas 本身，而在于我们画了不该画的东西。' },
        { t: 'h2', x: '按设备能力动态定档' },
        { t: 'p', x: '根据屏幕宽度、设备像素比与 `navigator.hardwareConcurrency` 估算粒子预算：手机端 60 个、平板 110 个、桌面 180 个。超过预算时优先保留亮度高、运动慢的粒子。' },
        { t: 'code', lang: 'js', x: 'function budget() {\n  const w = window.innerWidth;\n  if (w < 640) return 60;\n  if (w < 1024) return 110;\n  return 180;\n}' },
        { t: 'h2', x: '把静态部分烘焙成图层' },
        { t: 'p', x: '星云的色彩分布几乎是静止的，只有缓慢的旋转。这部分完全可以离屏渲染一次，之后每帧只做一次带透明度变换的 `drawImage`，成本远低于重复绘制数十个径向渐变。' },
        { t: 'h2', x: '看不见的时候就停下来' },
        { t: 'p', x: '监听 `visibilitychange`，页面隐藏时取消 `requestAnimationFrame`。另外在 `prefers-reduced-motion: reduce` 下直接渲染一张静态图，尊重用户的系统设置。' },
        { t: 'ul', items: ['切后台自动暂停，回来时复位时间戳避免跳帧', '滚动期间降低绘制频率，滚动静止后恢复', '限制 devicePixelRatio 上限为 2，避免高分屏过度绘制'] },
        { t: 'quote', x: '性能优化的第一步，永远是先停止做无用功。' }
      ]
    },
    {
      id: 'a05',
      title: 'LocalStorage 架构：把后端装进浏览器',
      abbr: 'localstoragejgbdhdzjllq',
      category: '技术前线',
      tags: ['JavaScript', '本地存储', '架构'],
      author: AUTHOR,
      date: '2026-10-15 16:30',
      updated: '2026-10-18 11:26',
      cover: 'assets/img/cover-6.svg',
      views: 6890,
      likes: 512,
      collects: 341,
      pinned: false,
      featured: false,
      readMin: 13,
      excerpt:
        '没有后端，也能拥有完整的数据层。本文分享一套基于 LocalStorage 的轻量数据模型：命名空间、版本迁移、写入节流与容错兜底。',
      content: [
        { t: 'p', x: '当站点完全静态化，浏览器存储就成了唯一的「数据库」。它简单、同步、容量有限，但只要设计得当，足以支撑点赞、评论、收藏、阅读进度等全部互动数据。' },
        { t: 'h2', x: '命名空间与版本号' },
        { t: 'p', x: '所有键统一使用 `nebula:` 前缀，避免与同域其他应用冲突。同时维护一个 `nebula:version` 键，当数据结构升级时按版本号执行迁移函数，而不是直接丢弃用户数据。' },
        { t: 'code', lang: 'js', x: "const KEY = {\n  likes: 'nebula:likes',\n  collects: 'nebula:collects',\n  comments: 'nebula:comments',\n  version: 'nebula:version'\n}" },
        { t: 'h2', x: '写入节流与合并' },
        { t: 'p', x: 'LocalStorage 是同步 API，频繁写入会造成主线程卡顿。阅读进度这类高频数据采用 400ms 节流合并，点赞等即时反馈则先更新内存与 UI，再异步落盘。' },
        { t: 'h2', x: '容错：存储也可能失败' },
        { t: 'p', x: '隐私模式、存储配额耗尽、被浏览器策略禁用，都会让 `setItem` 抛错。所有写操作都包裹在 try/catch 中，失败时降级为内存存储，并在界面上给出非阻断提示。' },
        { t: 'quote', x: '没有数据库的站点，更需要认真对待每一次写入。' }
      ]
    },
    {
      id: 'a06',
      title: '赛博朋克配色的色彩心理学',
      abbr: 'sbpkssdsxlx',
      category: '设计美学',
      tags: ['设计系统', 'CSS', '灵感'],
      author: AUTHOR,
      date: '2026-10-02 19:10',
      updated: '2026-10-06 15:48',
      cover: 'assets/img/cover-1.svg',
      views: 5980,
      likes: 470,
      collects: 218,
      pinned: false,
      featured: false,
      readMin: 8,
      excerpt:
        '霓虹青与荧光紫为何总能击中未来感？从色彩对比、明度节奏到发光衰减，聊聊赛博视觉背后的可计算规律。',
      content: [
        { t: 'p', x: '赛博朋克不是「把所有高饱和颜色堆在一起」。真正有效的霓虹视觉，依赖深色底、高对比点缀与克制的用色面积。' },
        { t: 'h2', x: '深色底是必要条件' },
        { t: 'p', x: '荧光色只有在极暗的背景下才会产生「自发光」错觉。底色的明度建议控制在 4% 到 8% 之间，太高会让霓虹失去穿透力。' },
        { t: 'h2', x: '三色原则与面积比例' },
        { t: 'ul', items: ['主光色（冰蓝/青）占 60%：用于链接、进度、主按钮', '辅光色（霓虹紫）占 30%：用于标题渐变与装饰', '强调色（赛博橙）占 10%：仅用于警示与关键数据'] },
        { t: 'p', x: '当三种颜色面积接近时，画面会立刻变得廉价。克制，是赛博美学最稀缺的品质。' },
        { t: 'h2', x: '发光的衰减曲线' },
        { t: 'p', x: '真实的霓虹灯有光晕扩散。使用多层 `box-shadow` 模拟衰减，而不是单一的大模糊，会让边缘更干净、更像光而非污渍。' },
        { t: 'code', lang: 'css', x: '.neon {\n  box-shadow:\n    0 0 6px rgba(56,232,255,.6),\n    0 0 18px rgba(56,232,255,.35),\n    0 0 42px rgba(56,232,255,.18);\n}' },
        { t: 'quote', x: '未来感不是更亮的颜色，而是更准确的光。' }
      ]
    },
    {
      id: 'a07',
      title: 'AI 编程搭档：从结对到共创',
      abbr: 'aibcdctjdgcg',
      category: '智能纪元',
      tags: ['AI', '工程化', '灵感'],
      author: AUTHOR,
      date: '2026-09-21 08:50',
      updated: '2026-09-25 20:33',
      cover: 'assets/img/cover-2.svg',
      views: 11260,
      likes: 903,
      collects: 476,
      pinned: false,
      featured: true,
      readMin: 10,
      excerpt:
        '当 AI 能写出 80% 的样板代码，工程师的核心价值会发生什么变化？这是一份来自真实项目的观察与反思。',
      content: [
        { t: 'p', x: '过去一年，我的工作方式发生了明显变化：从「逐行敲代码」变成「描述意图、审查产物、修正边界」。这不是效率的简单叠加，而是协作模式的迁移。' },
        { t: 'h2', x: 'AI 最擅长的是「有明确边界的体力活」' },
        { t: 'p', x: '表单校验、数据转换、样式还原，这些任务目标清晰、评价标准客观，交给 AI 往往一次就能达到可用水平。而需求本身的模糊性，依然需要人来消解。' },
        { t: 'h2', x: '审查能力成为新的核心竞争力' },
        { t: 'p', x: '当代码产出速度超过阅读速度，团队最大的风险从「写不出来」变成「看不懂却上线了」。能快速识别隐患、判断抽象是否过度，比手速更重要。' },
        { t: 'ul', items: ['要求 AI 解释设计取舍，而不只是给结果', '对关键路径保持怀疑，优先补充测试', '把重复决策固化成规范，减少随机性'] },
        { t: 'h2', x: '保持手写代码的能力' },
        { t: 'p', x: '就像计算器普及后我们仍需理解算术，手写代码能让你在 AI 给出错误方案时，第一时间察觉不对劲。工具放大能力，也会放大认知盲区。' },
        { t: 'quote', x: '不要交出判断力，只交出重复劳动。' }
      ]
    },
    {
      id: 'a08',
      title: '阅读进度与沉浸式排版实践',
      abbr: 'ydjdycjspa',
      category: '设计美学',
      tags: ['CSS', '前端', '无障碍'],
      author: AUTHOR,
      date: '2026-09-08 13:15',
      updated: '2026-09-10 09:02',
      cover: 'assets/img/cover-3.svg',
      views: 5340,
      likes: 402,
      collects: 187,
      pinned: false,
      featured: false,
      readMin: 9,
      excerpt:
        '长文阅读的体验，藏在行高、字距、留白与进度反馈这些不起眼的细节里。本文给出可直接复用的排版参数。',
      content: [
        { t: 'p', x: '沉浸式阅读不是把背景换成黑色。真正影响阅读疲劳的，是行长、行高、对比度与视觉锚点的组合。' },
        { t: 'h2', x: '行长控制在 38 到 46 个汉字' },
        { t: 'p', x: '超过 60 个字，眼睛回到下一行时容易串行；低于 30 个字，换行过于频繁，阅读节奏被打断。正文容器最大宽度设为 760px 左右是安全区间。' },
        { t: 'h2', x: '行高与字距的黄金比例' },
        { t: 'code', lang: 'css', x: '.article-body {\n  max-width: 760px;\n  font-size: 17px;\n  line-height: 1.9;\n  letter-spacing: .02em;\n}' },
        { t: 'h2', x: '进度反馈带来的确定感' },
        { t: 'p', x: '顶部细进度条 + 目录高亮，是长文最重要的两个锚点。前者告诉你「还有多远」，后者告诉你「我在哪里」。' },
        { t: 'quote', x: '好的排版不会让人注意到排版，只会让人忘记时间。' }
      ]
    },
    {
      id: 'a09',
      title: 'CSS Grid 构建全息卡片矩阵',
      abbr: 'cssgridgjjhkmzjz',
      category: '技术前线',
      tags: ['CSS', '前端', '设计系统'],
      author: AUTHOR,
      date: '2026-08-26 11:05',
      updated: '2026-08-29 17:20',
      cover: 'assets/img/cover-4.svg',
      views: 4780,
      likes: 356,
      collects: 164,
      pinned: false,
      featured: false,
      readMin: 7,
      excerpt:
        '不写一行媒体查询，也能做出优雅的响应式卡片矩阵。Grid 的 auto-fit 与 minmax 组合值得你重新认识。',
      content: [
        { t: 'p', x: '响应式布局的经典做法是堆断点。但卡片列表这类「同构排列」的场景，Grid 的自动填充能力可以让布局自己适应容器宽度。' },
        { t: 'h2', x: '一行代码完成自适应' },
        { t: 'code', lang: 'css', x: '.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));\n  gap: 24px;\n}' },
        { t: 'p', x: '`minmax(280px, 1fr)` 表示每列至少 280px，剩余空间均分。容器放不下更多列时自动换行，无需任何断点。' },
        { t: 'h2', x: '卡片的视觉层次' },
        { t: 'ul', items: ['封面：3:2 比例，使用 aspect-ratio 固定', '标题：最多两行，超出省略', '元信息：单行横排，图标 + 数字'] },
        { t: 'p', x: '悬浮时上浮 6px、阴影扩散、边框发光，配合 `will-change: transform` 可以在大多数设备上保持顺滑。' }
      ]
    },
    {
      id: 'a10',
      title: '无障碍动效：让炫酷不伤人',
      abbr: 'wzadyxrckbssr',
      category: '设计美学',
      tags: ['无障碍', '动效', '前端'],
      author: AUTHOR,
      date: '2026-08-11 15:44',
      updated: '2026-08-14 10:18',
      cover: 'assets/img/cover-5.svg',
      views: 3260,
      likes: 268,
      collects: 132,
      pinned: false,
      featured: false,
      readMin: 8,
      excerpt:
        '闪烁、视差、跟手光晕，对部分用户而言可能是眩晕与不适的来源。如何在保持视觉张力的同时守住无障碍底线？',
      content: [
        { t: 'p', x: '动效是双刃剑。对多数人它是氛围，对前庭功能敏感的用户，它可能是真实的生理负担。`prefers-reduced-motion` 是浏览器给出的明确信号。' },
        { t: 'h2', x: '尊重系统偏好' },
        { t: 'code', lang: 'css', x: '@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {\n    animation-duration: .01ms !important;\n    transition-duration: .01ms !important;\n  }\n}' },
        { t: 'p', x: '本项目在该模式下会关闭粒子漂移、页面转场与视差，只保留必要的状态反馈。视觉依然成立，但刺激大幅降低。' },
        { t: 'h2', x: '避免高频闪烁' },
        { t: 'p', x: '每秒三次以上的闪烁对光敏性癫痫用户有风险。所有光效的循环周期都控制在 2 秒以上，且不使用全屏亮暗交替。' },
        { t: 'quote', x: '真正的专业，是让最脆弱的使用者也能顺利抵达内容。' }
      ]
    },
    {
      id: 'a11',
      title: '我的 2026 前端工具箱',
      abbr: 'wd2026qdgjx',
      category: '工具效率',
      tags: ['工程化', '前端', '灵感'],
      author: AUTHOR,
      date: '2026-07-30 22:08',
      updated: '2026-08-03 12:36',
      cover: 'assets/img/cover-6.svg',
      views: 8120,
      likes: 623,
      collects: 356,
      pinned: false,
      featured: false,
      readMin: 6,
      excerpt:
        '一年里试了三十多款工具，最后留在日常流程里的只有九个。这份清单没有广告，只有真实使用频率。',
      content: [
        { t: 'p', x: '工具清单很容易变成收藏夹坟场。我只保留每天都会打开的那几个，其余全部卸载，减少选择成本。' },
        { t: 'h2', x: '编辑与调试' },
        { t: 'ul', items: ['VS Code + 极简主题，关闭 90% 的插件', 'Chrome DevTools 的 Performance 面板，每周至少看一次', 'Raycast 替代 Spotlight，流程自动化省下大量切换时间'] },
        { t: 'h2', x: '设计与协作' },
        { t: 'p', x: 'Figma 负责设计稿，Excalidraw 负责想不清楚的时候。很多架构问题，画出来就解决了一半。' },
        { t: 'h2', x: '构建与部署' },
        { t: 'p', x: '静态站点首选零配置部署，把精力留给内容本身。构建工具只保留一套，避免「工具链维护」变成新的项目。' },
        { t: 'quote', x: '工具应该消失在流程里，而不是成为流程本身。' }
      ]
    },
    {
      id: 'a12',
      title: '用 Web Audio 合成 UI 音效',
      abbr: 'ywebaudiohcuiyx',
      category: '技术前线',
      tags: ['JavaScript', '动效', '前端'],
      author: AUTHOR,
      date: '2026-07-16 18:22',
      updated: '2026-07-19 09:45',
      cover: 'assets/img/cover-1.svg',
      views: 4120,
      likes: 318,
      collects: 149,
      pinned: false,
      featured: false,
      readMin: 9,
      excerpt:
        '不加载任何音频文件，只用几行振荡器代码，就能为点击、点赞、提交配上恰到好处的电子音。',
      content: [
        { t: 'p', x: '为几个短音效引入几百 KB 的音频资源并不划算。Web Audio 的 OscillatorNode 可以在毫秒级合成清脆的电子音，且完全离线。' },
        { t: 'h2', x: '一个最小可用的音效函数' },
        { t: 'code', lang: 'js', x: 'function blip(freq = 880, dur = 0.08) {\n  const ctx = audioCtx();\n  const osc = ctx.createOscillator();\n  const gain = ctx.createGain();\n  osc.type = "triangle";\n  osc.frequency.value = freq;\n  gain.gain.setValueAtTime(0.12, ctx.currentTime);\n  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);\n  osc.connect(gain).connect(ctx.destination);\n  osc.start();\n  osc.stop(ctx.currentTime + dur);\n}' },
        { t: 'h2', x: '注意浏览器的自动播放策略' },
        { t: 'p', x: 'AudioContext 必须在用户手势中创建或恢复，否则会处于 suspended 状态。本项目在第一次点击时初始化，并允许用户随时关闭音效与调节音量。' },
        { t: 'p', x: '音效默认关闭。声音应当是可选增强，而不是默认打扰。' }
      ]
    },
    {
      id: 'a13',
      title: '暗色主题的 12 个细节',
      abbr: 'asztd12gxj',
      category: '设计美学',
      tags: ['设计系统', 'CSS', '无障碍'],
      author: AUTHOR,
      date: '2026-07-03 20:55',
      updated: '2026-07-07 14:12',
      cover: 'assets/img/cover-2.svg',
      views: 5640,
      likes: 431,
      collects: 205,
      pinned: false,
      featured: false,
      readMin: 7,
      excerpt:
        '把白色背景换成黑色，只是暗色主题的第一步。真正的难点在于对比度、阴影、图片与状态色的重新校准。',
      content: [
        { t: 'p', x: '直接反色的暗色模式往往更刺眼。深色背景会让同样的颜色显得更亮、更饱和，所有色彩都需要重新校准。' },
        { t: 'h2', x: '不要把纯黑当背景' },
        { t: 'p', x: '`#000` 会让阴影失去层次，也让文字产生光晕感。使用 5% 到 10% 明度的深蓝黑，画面会更柔和、更有空间感。' },
        { t: 'h2', x: '降低高饱和色的明度' },
        { t: 'ul', items: ['纯白文字改为 90% 明度的冷灰', '品牌色在暗色下降低饱和度约 15%', '描边透明度从 10% 提升到 18%'] },
        { t: 'p', x: '另外，暗色模式下图片容易显得过亮。给图片容器叠加一层低透明度的黑色蒙版，可以有效降低突兀感。' },
        { t: 'quote', x: '暗色不是反色，而是另一套完整的光照逻辑。' }
      ]
    },
    {
      id: 'a14',
      title: '数据可视化：让统计会呼吸',
      abbr: 'sjkshrstjhx',
      category: '设计美学',
      tags: ['可视化', 'JavaScript', '前端'],
      author: AUTHOR,
      date: '2026-06-20 09:18',
      updated: '2026-06-23 16:40',
      cover: 'assets/img/cover-3.svg',
      views: 4890,
      likes: 372,
      collects: 191,
      pinned: false,
      featured: false,
      readMin: 8,
      excerpt:
        '数字不应该只是静态文本。用最少的动画与最清晰的层级，让访问量、点赞数、运行天数拥有自己的节奏。',
      content: [
        { t: 'p', x: '个人博客的数据面板不需要复杂图表，四到六个关键指标足够。重点在于「变化」——数字增长时的滚动动画，会让页面显得活着。' },
        { t: 'h2', x: '滚动数字的三个原则' },
        { t: 'ol', items: ['时长不超过 900ms，避免等待焦虑', '使用缓出曲线，先快后慢更自然', '尊重 reduced-motion，直接显示终值'] },
        { t: 'code', lang: 'js', x: 'function tween(el, to) {\n  const start = performance.now();\n  const from = Number(el.textContent) || 0;\n  requestAnimationFrame(function step(now) {\n    const p = Math.min((now - start) / 900, 1);\n    const ease = 1 - Math.pow(1 - p, 3);\n    el.textContent = Math.round(from + (to - from) * ease);\n    if (p < 1) requestAnimationFrame(step);\n  });\n}' },
        { t: 'h2', x: '火热度条比饼图更直观' },
        { t: 'p', x: '标签热度用长度表达比用角度更容易比较。横向条形图、从大到小排序，是最不容易出错的选择。' }
      ]
    },
    {
      id: 'a15',
      title: '离线优先：静态站点的缓存策略',
      abbr: 'lxyxjtzdhdccl',
      category: '技术前线',
      tags: ['性能优化', '工程化', '本地存储'],
      author: AUTHOR,
      date: '2026-06-05 12:30',
      updated: '2026-06-08 08:55',
      cover: 'assets/img/cover-4.svg',
      views: 3980,
      likes: 296,
      collects: 158,
      pinned: false,
      featured: false,
      readMin: 11,
      excerpt:
        '从 LocalStorage 缓存文章、到 Service Worker 预缓存页面，静态博客的「二次加载」可以做到近乎瞬间。',
      content: [
        { t: 'p', x: '静态站点的最大优势是没有接口等待。如果连文件请求都能本地命中，打开文章的速度会接近原生应用。' },
        { t: 'h2', x: '分级缓存策略' },
        { t: 'ul', items: ['HTML：网络优先，失败回退缓存', 'CSS / JS / 图片：缓存优先，版本号失效', '文章互动数据：本地存储，实时读写'] },
        { t: 'h2', x: 'Service Worker 的适用范围' },
        { t: 'p', x: 'Service Worker 需要 https 或 localhost。本地双击打开时它不会注册，因此项目同时保留了「纯静态离线」方案：所有资源均为相对路径，不依赖任何网络。' },
        { t: 'code', lang: 'js', x: "if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {\n  navigator.serviceWorker.register('./sw.js');\n}" },
        { t: 'quote', x: '离线的意义不是断网可用，而是不再把用户的耐心交给网络。' }
      ]
    },
    {
      id: 'a16',
      title: '写作是我的第二编译器',
      abbr: 'xzswdd2byq',
      category: '星际日志',
      tags: ['写作', '灵感'],
      author: AUTHOR,
      date: '2026-05-22 23:10',
      updated: '2026-05-25 10:05',
      cover: 'assets/img/cover-5.svg',
      views: 2870,
      likes: 241,
      collects: 118,
      pinned: false,
      featured: false,
      readMin: 6,
      excerpt:
        '代码编译成程序，文字编译成理解。写作逼我把模糊的直觉拆成可验证的句子，这和技术思考是同一件事。',
      content: [
        { t: 'p', x: '每次以为自己想清楚了，开始写才发现逻辑有洞。写作像编译器，会把你思维里的类型错误全部报出来。' },
        { t: 'h2', x: '先写结论，再补论证' },
        { t: 'p', x: '技术文章最怕铺垫太长。先给出结论，读者才有耐心看你的推导过程。这和写函数先确定返回类型是一个道理。' },
        { t: 'h2', x: '删掉一半，再删一半' },
        { t: 'p', x: '初稿里的形容词、背景铺垫、重复表达，至少可以删掉四成。剩下的才是信息。' },
        { t: 'quote', x: '清晰是删减出来的，不是添加出来的。' }
      ]
    },
    {
      id: 'a17',
      title: '响应式断点之外：容器查询入门',
      abbr: 'xysddzwzrqcxrm',
      category: '技术前线',
      tags: ['CSS', '前端', '工程化'],
      author: AUTHOR,
      date: '2026-05-09 17:26',
      updated: '2026-05-12 13:14',
      cover: 'assets/img/cover-6.svg',
      views: 3560,
      likes: 271,
      collects: 143,
      pinned: false,
      featured: false,
      readMin: 8,
      excerpt:
        '组件应该响应自己所在的容器，而不是整个视口。容器查询让「一次编写、到处适配」真正成立。',
      content: [
        { t: 'p', x: '媒体查询关注视口，但组件实际关心的是「我被放在多宽的空间里」。侧边栏里的卡片和主区域的卡片，宽度可能差一倍。' },
        { t: 'h2', x: '让组件自己适配' },
        { t: 'code', lang: 'css', x: '.card-wrap { container-type: inline-size; }\n\n@container (max-width: 360px) {\n  .card { grid-template-columns: 1fr; }\n  .card__cover { display: none; }\n}' },
        { t: 'p', x: '启用容器查询后，卡片在窄容器中自动切换为紧凑布局，无需任何页面级断点配合。' },
        { t: 'h2', x: '渐进增强的写法' },
        { t: 'p', x: '先写出可用的基础布局，再用 `@supports (container-type: inline-size)` 包裹增强样式。老浏览器看到的依然是完整可用的页面。' }
      ]
    },
    {
      id: 'a18',
      title: '建站周年：星云志的 365 天',
      abbr: 'jzznxyzd365t',
      category: '星际日志',
      tags: ['写作', '灵感', '前端'],
      author: AUTHOR,
      date: '2026-04-18 00:05',
      updated: '2026-04-18 09:30',
      cover: 'assets/img/cover-1.svg',
      views: 6410,
      likes: 512,
      collects: 267,
      pinned: false,
      featured: false,
      readMin: 5,
      excerpt:
        '一年，18 篇文章，四套主题，无数次重写。记录这个纯前端博客从第一行代码到现在的全部变化。',
      content: [
        { t: 'p', x: '一年前的今天，这个站点只有一个居中的标题。今天它有 18 篇文章、四套主题、完整的本地互动数据层，以及一群偶尔路过的访客。' },
        { t: 'h2', x: '三个重要转折' },
        { t: 'ol', items: ['把动画从「堆叠」改成「编排」，页面第一次变得安静', '引入本地数据层，互动不再是一次性的演出', '重写主题系统，让四套配色共用一套结构'] },
        { t: 'h2', x: '接下来想做的事' },
        { t: 'p', x: '更多长文、更克制的动效、更好的无障碍支持。以及，继续写下去。' },
        { t: 'quote', x: '个人网站最珍贵的部分，是它允许你慢慢变好。' }
      ]
    }
  ];

  /** 标签元数据：用于标签页分组与配色（未列出的标签自动归入默认组） */
  var TAG_META = {
    CSS: { group: '技术', color: 'cyan' },
    JavaScript: { group: '技术', color: 'yellow' },
    Tailwind: { group: '技术', color: 'cyan' },
    架构: { group: '技术', color: 'purple' },
    工程化: { group: '技术', color: 'blue' },
    本地存储: { group: '技术', color: 'green' },
    性能优化: { group: '技术', color: 'orange' },
    可视化: { group: '设计', color: 'blue' },
    设计系统: { group: '设计', color: 'purple' },
    动效: { group: '设计', color: 'pink' },
    无障碍: { group: '设计', color: 'green' },
    灵感: { group: '生活', color: 'orange' },
    写作: { group: '生活', color: 'pink' },
    前端: { group: '技术', color: 'cyan' },
    AI: { group: '前沿', color: 'purple' }
  };

  /** 站点公告（首页跑马灯） */
  var NOTICES = [
    '本站已全面支持四套主题，试试右下角的主题按钮？',
    '新文章《用 CSS Houdini 重塑加载动画》已发布',
    '所有互动数据保存在你的浏览器本地，刷新不会丢失',
    '留言板已开放，欢迎留下你的坐标与想法'
  ];

  // 暴露到全局，供其他脚本读取（纯静态项目，避免模块加载的 file:// 限制）
  window.NEBULA_DATA = {
    author: AUTHOR,
    articles: ARTICLES,
    tagMeta: TAG_META,
    notices: NOTICES
  };
})();
