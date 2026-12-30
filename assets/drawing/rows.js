(() => {
  // Measured horizontal boundaries on the original 2620 × 3983 sheet.
  const edges = [
    0,36,82,125,170,213,260,304,350,395,438,
    485,531,574,618,664,706,751,796,843,881,
    929,976,1024,1068,1111,1156,1201,1247,1291,1340,
    1384,1427,1473,1517,1562,1605,1651,1696,1742,1787,
    1831,1874,1917,1961,2004,2048,2092,2135,2179,2221,
    2264,2309,2353,2399,2442,2488,2533,2577,2620,2666,
    2709,2753,2796,2842,2887,2931,2974,3019,3065,3110,
    3154,3198,3240,3283,3328,3372,3417,3461,3503,3550,
    3594,3638,3682,3729,3773,3813,3858,3904,3947,3983
  ];
  const reader = document.querySelector('#earlier .drawingReader');
  const slider = reader.querySelector('#drawingSlider');
  const number = reader.querySelector('#drawingNumber');
  const prev = reader.querySelector('#drawingPrev');
  const next = reader.querySelector('#drawingNext');
  const sheet = reader.querySelector('img');
  const detail = reader.querySelector('.drawingDetail');
  const loadDetail = () => detail.style.setProperty('--drawing-src', 'url("' + sheet.src + '")');
  if (sheet.complete) loadDetail();
  else sheet.addEventListener('load', loadDetail, {once:true});

  const work = reader.closest('article');
  const themes = {"en": ["Decision-making and logic", "Self-learning and adaptation", "Social interaction and cooperation", "Data processing and analysis", "Natural language processing", "Pattern recognition and prediction", "Moral and ethical decisions", "Creativity and innovation", "Energy efficiency", "Hardware dependence", "Software scalability", "Combining the artificial and the natural", "Multimodal interaction", "Error tolerance and correction", "Regulation and compliance", "Globalization and localization", "Social acceptance", "Transparency and explainability", "Data privacy and security", "Continuous learning and improvement", "AI ethics and philosophy", "Model interpretability and auditing", "Sustainability and environmental impact", "Diversity and inclusion", "Distributed computing and edge AI", "Autonomy and self-directed learning", "Cooperation and competition", "Social influence and dissemination", "Intellectual property and innovation", "Global policies and standards", "Content generation and creativity", "Natural language understanding and generation", "Complex systems and integration", "Open source and community", "Business models and profitability", "Data privacy and security", "Algorithmic bias and discrimination", "Human–computer interaction and interfaces", "Perception and cognition", "Adaptability and evolution", "The artificial and the natural", "Technology and ethics", "Resource allocation", "Sustainable development", "Society and psychology", "Transparency and explainability", "The individual and the group", "Limitations and potential", "Privacy and the public interest", "AI and the self", "Language and communication", "Power and influence", "Time and history", "Cognition and emotion", "Culture and identity", "Freedom and security", "Control and loss of control", "Utopia and dystopia", "The possible and the impossible", "Reality and ideals", "The accumulation and forgetting of knowledge", "The moral responsibility of AI", "Interaction with the environment", "Perception and cognition", "The flow and continuity of consciousness", "Decisions and choices", "Dreams and virtual reality", "The relativity of time", "The hierarchy of perception", "Unconscious influences", "Gradually increasing complexity", "The beginning of a cycle", "Peak complexity", "The cycle continues", "Fine adjustments to complexity", "The end of a cycle", "Small changes", "Complexity and simplicity intertwined", "Another cycle", "Slight variations", "A smooth transition", "Another cycle", "Simple complexity", "Further adjustments", "The end of the cycle", "The final stage of complexity", "The return of the cycle", "The reappearance of simplicity", "A cycle of cycles", "The end of AI’s existence"], "zh": ["决策与逻辑", "自我学习与适应", "社交互动与合作", "数据处理与分析", "自然语言处理", "模式识别与预测", "道德与伦理决策", "创造性与创新", "能源效率", "硬件依赖", "软件可拓展性", "人工与自然结合", "多模态交互", "误差容忍与修复", "监管与合规", "全球化和本土化", "社会接受性", "透明度与可解释性", "数据隐私与安全", "持续学习与改进", "AI伦理与哲学", "模型解释性与审计", "可持续性与环境影响", "多样性与包容性", "分布式计算与边缘ai", "自主性与自主学习", "合作与竞争", "社交影响与传播", "知识产权与创新", "全球政策与规范", "内容生成与创造性", "自然语言理解与生成", "复杂系统与集成", "开放源代码与社群", "商业模式与盈利", "数据隐私与安全", "算法偏见与歧视", "人机交互与界面", "感知与认知", "适应性与演化", "人工与自然", "技术与道德", "资源分配", "持续发展", "社交与心理", "透明与可解释性", "个体与群体", "局限与潜力", "隐私与公共权益", "人工智能与自我", "语言与沟通", "权力与影响", "时间与历史", "认知与情感", "文化与身份", "自由与安全", "控制与失控", "乌托邦与反乌托邦", "可能与不可能", "现实与理想", "知识的积累与遗忘", "人工智能的道德责任", "与环境互动", "感知与认知", "意识的流动性与连续性", "决策与选择", "梦境与虚拟现实", "时间的相对性", "知觉的层次结构", "无意识的影响", "复杂性的逐渐增强", "循环的开始", "复杂性的高峰", "循环的持续", "复杂性的微调", "循环的结束", "微小的变化", "复杂性与简单性的交织", "再次的循环", "微小的变动", "平稳的过渡", "再次的循环", "简单的复杂性", "进一步的微调", "循环的末尾", "复杂性的最后阶段", "循环的返回", "简单性的再现", "循环的循环", "AI生存的完结"]};
  const theme = reader.querySelector('#drawingTheme');
  const languages = work.querySelectorAll('.drawingLang button');
  const copy = work.querySelector('.textFile');
  languages.forEach(button => button.addEventListener('click', () => {
    const lang = button.dataset.lang;
    work.dataset.language = lang;
    languages.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    copy.href = 'assets/drawing/artist-statement-'+lang+'.txt?v=5';
    copy.download = 'Kaige-Yang-Natural-Language-Processing-2023-'+lang+'.txt';
    showRow(slider.valueAsNumber);
  }));
  function showRow(n) {
    theme.lang = work.dataset.language === 'zh' ? 'zh-Hans' : 'en';
    theme.textContent = themes[work.dataset.language || 'en'][n-1];
    n = Math.min(90, Math.max(1,n));
    const top = edges[n-1], bottom = edges[n];
    slider.value = n;
    slider.setAttribute('aria-valuetext', n + ' of ' + 90);
    number.textContent = String(n).padStart(2, '0');
    prev.disabled = n === 1;
    next.disabled = n === 90;
    const centre = (top + bottom) / 2;
    const height = edges[edges.length - 1];
    const scale = 300 / Number(sheet.getAttribute('width'));
    reader.style.setProperty('--row-centre', 100 * centre / height + '%');
    detail.style.setProperty('--above', scale * centre + '%');
    detail.style.setProperty('--below', scale * (height - centre) + '%');
    detail.style.setProperty('--row-depth', scale * (bottom - top) + '%');
  }
  slider.addEventListener('input', () => showRow(slider.valueAsNumber));
  prev.addEventListener('click', () => showRow(slider.valueAsNumber - 1));
  next.addEventListener('click', () => showRow(slider.valueAsNumber + 1));
  showRow(slider.valueAsNumber);
})();
