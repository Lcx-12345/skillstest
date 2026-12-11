/**
 * Tailwind CSS v3 配置
 * ------------------------------------------------------------
 * 说明：
 * 1. 本项目为纯静态站点，Tailwind 通过本地构建产出 assets/css/tailwind.min.css，
 *    构建后无需任何 CDN / 网络请求即可离线运行。
 * 2. content 覆盖全部 HTML 页面与 JS 脚本，脚本中的模板字符串类名同样会被扫描。
 * 3. 主色通过 CSS 变量与自定义类在 assets/css/main.css 中实现，Tailwind 负责
 *    布局、间距、排版等原子能力，两者配合避免样式冲突。
 */
module.exports = {
  content: ['./*.html', './assets/js/*.js'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'Avenir Next', 'PingFang SC', 'sans-serif'],
        mono: ['SFMono-Regular', 'Consolas', 'Menlo', 'monospace']
      },
      maxWidth: {
        shell: '1400px'
      },
      screens: {
        xs: '420px'
      }
    }
  },
  plugins: []
}
