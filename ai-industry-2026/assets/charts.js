// assets/charts.js — 2026 全球人工智能产业研究报告
(function() {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();

  var baseTooltip = {
    trigger: 'axis',
    appendToBody: true,
    axisPointer: { type: 'shadow' }
  };
  var baseAxis = {
    axisLine: { lineStyle: { color: rule } },
    axisTick: { show: false },
    axisLabel: { color: muted, fontSize: 12 },
    splitLine: { lineStyle: { color: rule, opacity: 0.6 } }
  };

  // --- Chart 1: Gartner 全球AI支出分项 2025-2027 (堆叠柱, 十亿美元) ---
  var el1 = document.getElementById('chart-gartner');
  if (el1) {
    var c1 = echarts.init(el1, null, { renderer: 'svg' });
    var segs = [
      { name: 'AI基础设施', color: accent, data: [981.9, 1484.4, 1977.7] },
      { name: 'AI服务', color: accent2, data: [434.0, 576.5, 745.7] },
      { name: 'AI软件', color: muted, data: [288.2, 461.6, 656.4] },
      { name: 'AI安全', color: accent + '99', data: [25.9, 51.3, 86.0] },
      { name: '智能体与助手', color: accent2 + '99', data: [16.5, 29.2, 65.5] },
      { name: '模型/平台/数据等其他', color: rule, data: [40.1, 67.4, 106.2] }
    ];
    c1.setOption({
      animation: false,
      color: segs.map(function(s) { return s.color; }),
      tooltip: Object.assign({}, baseTooltip, {
        valueFormatter: function(v) { return v + ' 十亿美元'; }
      }),
      legend: { bottom: 0, textStyle: { color: muted, fontSize: 12 }, itemWidth: 14, itemHeight: 10 },
      grid: { top: 40, left: 60, right: 30, bottom: 70 },
      xAxis: Object.assign({}, baseAxis, { type: 'category', data: ['2025', '2026E', '2027E'], splitLine: { show: false } }),
      yAxis: Object.assign({}, baseAxis, { type: 'value', name: '十亿美元', nameTextStyle: { color: muted } }),
      series: segs.map(function(s) {
        return {
          name: s.name, type: 'bar', stack: 'total', barWidth: '42%', data: s.data,
          itemStyle: { color: s.color }, emphasis: { focus: 'series' }
        };
      })
    });
    window.addEventListener('resize', function() { c1.resize(); });
  }

  // --- Chart 2: 四大云厂商 2026 资本开支指引 (十亿美元) ---
  var el2 = document.getElementById('chart-capex');
  if (el2) {
    var c2 = echarts.init(el2, null, { renderer: 'svg' });
    c2.setOption({
      animation: false,
      tooltip: Object.assign({}, baseTooltip, { valueFormatter: function(v) { return '约 ' + v + ' 十亿美元'; } }),
      grid: { top: 40, left: 60, right: 40, bottom: 30 },
      xAxis: Object.assign({}, baseAxis, { type: 'category', data: ['亚马逊', '谷歌', '微软', 'Meta', '甲骨文'], splitLine: { show: false } }),
      yAxis: Object.assign({}, baseAxis, { type: 'value', name: '十亿美元', nameTextStyle: { color: muted } }),
      series: [{
        type: 'bar', barWidth: '45%',
        data: [
          { value: 220, itemStyle: { color: accent } },
          { value: 200, itemStyle: { color: accent } },
          { value: 170, itemStyle: { color: accent } },
          { value: 140, itemStyle: { color: accent } },
          { value: 50, itemStyle: { color: accent + '99' } }
        ],
        label: { show: true, position: 'top', color: ink, fontSize: 12, fontWeight: 600,
          formatter: function(p) { return p.value; } }
      }]
    });
    window.addEventListener('resize', function() { c2.resize(); });
  }

  // --- Chart 3: AA Intelligence Index 头部模型 (横向条形, 按厂商着色) ---
  var el3 = document.getElementById('chart-models');
  if (el3) {
    var c3 = echarts.init(el3, null, { renderer: 'svg' });
    var vendorColor = { 'Anthropic': accent, 'OpenAI': accent2, 'Google': muted, 'Moonshot': accent2 + '99' };
    var models = [
      { n: 'Claude Fable 5.2 (Max)', v: 65, o: 'Anthropic' },
      { n: 'GPT-6.2 Astra (Xhigh)', v: 62, o: 'OpenAI' },
      { n: 'Gemini 4 Neon (Xhigh)', v: 62, o: 'Google' },
      { n: 'Gemini 4 Carbon (High)', v: 60, o: 'Google' },
      { n: 'Claude Opus 5.5 (Max)', v: 59, o: 'Anthropic' },
      { n: 'Kimi K3.1 Pro', v: 47, o: 'Moonshot' }
    ];
    c3.setOption({
      animation: false,
      tooltip: Object.assign({}, baseTooltip, { valueFormatter: function(v) { return 'AA 智能指数: ' + v; } }),
      grid: { top: 30, left: 200, right: 60, bottom: 30 },
      xAxis: Object.assign({}, baseAxis, { type: 'value', max: 70, splitLine: { show: true } }),
      yAxis: Object.assign({}, baseAxis, {
        type: 'category', splitLine: { show: false },
        data: models.map(function(m) { return m.n; }).reverse(),
        axisLabel: { color: ink, fontSize: 12 }
      }),
      series: [{
        type: 'bar', barWidth: '55%',
        data: models.slice().reverse().map(function(m) {
          return { value: m.v, itemStyle: { color: vendorColor[m.o] } };
        }),
        label: { show: true, position: 'right', color: ink, fontSize: 12, fontWeight: 600 }
      }],
      legend: { show: false }
    });
    window.addEventListener('resize', function() { c3.resize(); });
  }

  // --- Chart 4: OpenRouter 中美模型周调用量对比 (万亿 tokens/周) ---
  var el4 = document.getElementById('chart-openrouter');
  if (el4) {
    var c4 = echarts.init(el4, null, { renderer: 'svg' });
    c4.setOption({
      animation: false,
      color: [accent, muted],
      tooltip: Object.assign({}, baseTooltip, { valueFormatter: function(v) { return v + ' 万亿 tokens/周'; } }),
      legend: { bottom: 0, textStyle: { color: muted, fontSize: 12 } },
      grid: { top: 40, left: 60, right: 30, bottom: 60 },
      xAxis: Object.assign({}, baseAxis, { type: 'category', data: ['4月27日–5月3日', '10月19日–10月25日'], splitLine: { show: false } }),
      yAxis: Object.assign({}, baseAxis, { type: 'value', name: '万亿 tokens', nameTextStyle: { color: muted } }),
      series: [
        { name: '中国模型', type: 'bar', barWidth: '30%', data: [7.942, 93.54],
          label: { show: true, position: 'top', color: ink, fontSize: 12, fontWeight: 600 } },
        { name: '美国模型', type: 'bar', barWidth: '30%', data: [3.258, 22.47],
          label: { show: true, position: 'top', color: muted, fontSize: 12 } }
      ]
    });
    window.addEventListener('resize', function() { c4.resize(); });
  }

  // --- Chart 5: 2026 全球AI融资季度退潮 (十亿美元) ---
  var el5 = document.getElementById('chart-funding');
  if (el5) {
    var c5 = echarts.init(el5, null, { renderer: 'svg' });
    c5.setOption({
      animation: false,
      tooltip: Object.assign({}, baseTooltip, { valueFormatter: function(v) { return v + ' 十亿美元'; } }),
      grid: { top: 40, left: 60, right: 30, bottom: 30 },
      xAxis: Object.assign({}, baseAxis, { type: 'category', data: ['2026 Q1', '2026 Q2', '2026 Q3'], splitLine: { show: false } }),
      yAxis: Object.assign({}, baseAxis, { type: 'value', name: '十亿美元', nameTextStyle: { color: muted } }),
      series: [{
        type: 'bar', barWidth: '42%',
        data: [
          { value: 239.1, itemStyle: { color: accent } },
          { value: 153.1, itemStyle: { color: accent + 'bb' } },
          { value: 103.3, itemStyle: { color: accent + '77' } }
        ],
        label: { show: true, position: 'top', color: ink, fontSize: 12, fontWeight: 600 }
      }]
    });
    window.addEventListener('resize', function() { c5.resize(); });
  }

  // --- Chart 6: 中国大模型市场规模与 2026 预测 (亿元人民币) ---
  var el6 = document.getElementById('chart-china-llm');
  if (el6) {
    var c6 = echarts.init(el6, null, { renderer: 'svg' });
    c6.setOption({
      animation: false,
      tooltip: Object.assign({}, baseTooltip, { valueFormatter: function(v) { return v + ' 亿元人民币'; } }),
      grid: { top: 40, left: 70, right: 30, bottom: 40 },
      xAxis: Object.assign({}, baseAxis, { type: 'category', data: ['2025 实际', '2026E (赛迪/36氪)', '2026E (产业世界)'], splitLine: { show: false },
        axisLabel: { color: muted, fontSize: 11, interval: 0 } }),
      yAxis: Object.assign({}, baseAxis, { type: 'value', name: '亿元', nameTextStyle: { color: muted } }),
      series: [{
        type: 'bar', barWidth: '40%',
        data: [
          { value: 495.4, itemStyle: { color: accent } },
          { value: 700, itemStyle: { color: accent + '99' } },
          { value: 850, itemStyle: { color: accent2 } }
        ],
        label: { show: true, position: 'top', color: ink, fontSize: 12, fontWeight: 600 }
      }]
    });
    window.addEventListener('resize', function() { c6.resize(); });
  }
})();
