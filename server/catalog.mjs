export const categories = ['全部', '市场', '世界', '经济', '金融', '科技', '商业', '政治', '分析与观点'];
export const assets = [
  ['SPX', '标普 500', '指数', '^GSPC', 5906.44, 0.68, 'USD', '指数基准'],
  ['NDX', '纳斯达克 100', '指数', '^NDX', 21523.8, 1.12, 'USD', '科技成长'],
  ['DJI', '道琼斯', '指数', '^DJI', 43814.31, -0.24, 'USD', '蓝筹股'],
  ['XAU', '黄金期货', '商品', 'GC=F', 2682.3, -0.42, 'USD', '贵金属'],
  ['BTC', '比特币', '加密货币', 'BTC-USD', 96835.42, 2.37, 'USD', '数字资产'],
  ['EURUSD', '欧元兑美元', '外汇', 'EURUSD=X', 1.0707, 0.18, 'USD', '主要货币'],
  ['NVDA', '英伟达', '股票', 'NVDA', 125, 2.26, 'USD', '半导体'],
  ['AAPL', '苹果', '股票', 'AAPL', 245.12, 0.87, 'USD', '消费电子'],
  ['MSFT', '微软', '股票', 'MSFT', 438.31, 1.21, 'USD', '企业软件'],
  ['AMZN', '亚马逊', '股票', 'AMZN', 225.64, -0.58, 'USD', '零售与云'],
  ['GOOGL', 'Alphabet', '股票', 'GOOGL', 178.37, 0.63, 'USD', '互联网'],
  ['META', 'Meta', '股票', 'META', 589.47, -0.76, 'USD', '互联网'],
  ['AMD', '超威半导体', '股票', 'AMD', 163.15, 1.53, 'USD', '半导体'],
  ['TSLA', '特斯拉', '股票', 'TSLA', 323.48, -1.62, 'USD', '汽车'],
  ['JPM', '摩根大通', '股票', 'JPM', 249.12, 0.31, 'USD', '银行'],
  ['XOM', '埃克森美孚', '股票', 'XOM', 111.53, -0.86, 'USD', '能源'],
  ['BREN', '布伦特原油', '商品', 'BZ=F', 78.28, -0.56, 'USD', '能源'],
  ['USDJPY', '美元兑日元', '外汇', 'JPY=X', 145.89, 0.21, 'JPY', '主要货币'],
  ['SSE', '上证指数', '指数', '000001.SS', 3320.2, 0.31, 'CNY', 'A 股'],
  ['HSI', '恒生指数', '指数', '^HSI', 19520, -0.4, 'HKD', '港股'],
  ['N225', '日经 225', '指数', '^N225', 39000, 0.28, 'JPY', '日本股票'],
  ['ETH', '以太坊', '加密货币', 'ETH-USD', 3242.0, -0.73, 'USD', '数字资产'],
].map(([code, name, type, ticker, price, change, currency, sector], index) => ({
  code,
  name,
  type,
  ticker,
  price,
  change,
  currency,
  sector,
  index,
}));
const stories = [
  [
    'chip-supply',
    '科技',
    '芯片供给变化，如何影响市场对 AI 的定价？',
    '从数据中心采购、交付周期和资本开支入手，梳理半导体产业链的主要观察指标。',
    'NVDA,AMD,MSFT',
    'chips',
  ],
  [
    'rate-liquidity',
    '经济',
    '降息预期如何传导到股债市场',
    '利率路径变动可能同时影响股票贴现率和债券价格。整理观察宏观数据的顺序。',
    'SPX,NDX,EURUSD',
    'markets',
  ],
  [
    'global-markets',
    '市场',
    '全球市场如何解读通胀与增长信号',
    '用股票、黄金与汇率三个视角，区分共同因素和各自的价格驱动。',
    'SPX,XAU,EURUSD',
    'city',
  ],
  [
    'energy-spread',
    '世界',
    '从供应链到原油价格，如何读懂能源溢价',
    '理解运输、库存和产量对能源期货的影响。',
    'BREN,XOM',
    'energy',
  ],
  [
    'bank-earnings',
    '金融',
    '银行财报中的净息差与信用成本',
    '拆解净利息收入、拨备与资产质量在财报中的位置。',
    'JPM',
    'city',
  ],
  [
    'cloud-spending',
    '商业',
    '云服务投资如何转化为企业收入',
    '比较云收入增速和资本支出的时间差，识别影响利润率的变量。',
    'MSFT,AMZN,GOOGL',
    'chips',
  ],
  [
    'trade-policy',
    '政治',
    '贸易政策如何影响行业成本',
    '对比关税对企业售价、毛利与供应商布局的传导。',
    'AAPL,TSLA',
    'energy',
  ],
  [
    'watch-volatility',
    '分析与观点',
    '如何区分价格波动与基本面变化',
    '用跨资产对照和风险来源记录建立观察框架。',
    'SPX,XAU,BTC',
    'markets',
  ],
  [
    'crypto-time',
    '市场',
    '加密资产全天交易意味着什么',
    '用日线切点、周末流动性和成交量理解价格变化。',
    'BTC,ETH',
    'markets',
  ],
  [
    'consumer-cycle',
    '商业',
    '消费电子公司的库存指标怎么看',
    '用周转和产品组合解释单季增速变化。',
    'AAPL',
    'chips',
  ],
  [
    'dollar-reference',
    '世界',
    '美元利率与主要货币为何会联动',
    '用两地利差、货币政策预期和风险偏好解释汇率变化。',
    'EURUSD,USDJPY',
    'city',
  ],
  [
    'inflation-guide',
    '经济',
    'CPI、PCE 与核心通胀有何区别',
    '梳理消费价格指标的篮子权重、类别与公布方式。',
    'SPX,XAU',
    'markets',
  ],
  [
    'capex-guide',
    '科技',
    '观察数据中心投资的三项指标',
    '跟踪机柜容量、电力成本和硬件交付。',
    'NVDA,MSFT,AMD',
    'chips',
  ],
  [
    'market-risk',
    '分析与观点',
    '如何给组合做一次简单的集中度检查',
    '先算单只股票与行业权重，再用基准理解重合风险。',
    'SPX,MSFT,NVDA',
    'markets',
  ],
  [
    'central-bank',
    '金融',
    '中央银行资产负债表如何影响市场',
    '关注公开资产负债表和银行准备金变化。',
    'JPM,EURUSD',
    'city',
  ],
  [
    'industrial-policy',
    '政治',
    '产业政策的影响如何传到公司财报',
    '识别政策受益对象、申请周期与成本变化。',
    'XOM,AMD',
    'energy',
  ],
  [
    'commodity-cycle',
    '市场',
    '原油期货曲线如何反映库存压力',
    '观察近远月价差，同时核对库存的季节变化。',
    'BREN,XOM',
    'energy',
  ],
  ['ad-revenue', '商业', '广告收入的增速要看哪些分项', '比较广告量、单价和汇率影响。', 'META,GOOGL', 'city'],
];
export const teachingArticles = stories.map(([id, category, title, summary, codes, image], index) => ({
  id,
  category,
  title,
  summary,
  assets: codes.split(','),
  image,
  source: '经纬市场',
  status: 'sample',
  publishedAt: new Date(Date.UTC(2026, 11, 21, 9, 0) - index * 3600000).toISOString(),
  body:
    id === 'chip-supply'
      ? [
          '在这组教学案例中，数据中心采购方延长了部分订单的交付窗口。我们假设英伟达与 AMD 的订单需求保持稳定，交付晚于原计划，因此收入确认时点可能后移。案例未提供任何公司的实际财报或最新指引。',
          '观察顺序可以从供应商的交期变化开始，再看云服务商的资本开支指引，最后核对芯片厂商下一季的收入结构。若交付延误来自封装瓶颈，缓解时间将影响假设能否成立。',
          '教学观察规则使用 NVDA 的模拟价格 124 与 125 美元。阈值仅用于验证任务是否执行，不能据此推断实际行情方向。',
        ]
      : [
          summary,
          '先核对事件日期，列出可能同时影响价格的其他因素。将观察对象与同类资产或大盘基准放在同一时间范围内比较。',
          '本文是研究方法课堂案例。相关价格、权重或阈值如标注为教学样例，仅供验证软件功能。',
        ],
}));
export const themes = [
  {
    id: 'ai-infra',
    name: '人工智能基础设施',
    description: '芯片、云服务和数字基础设施',
    image: 'chips',
    weights: { NVDA: 32, MSFT: 27, AMD: 16, GOOGL: 15, AMZN: 10 },
  },
  {
    id: 'cloud',
    name: '云计算与软件',
    description: '生成式 AI 需求、资本开支与服务收入',
    image: 'city',
    weights: { MSFT: 31, AMZN: 29, GOOGL: 22, META: 18 },
  },
  {
    id: 'energy',
    name: '能源与工业',
    description: '能源成本、运输和工业投资',
    image: 'energy',
    weights: { XOM: 40, JPM: 25, TSLA: 20, AAPL: 15 },
  },
];
export const channels = [
  ['global', '全球'],
  ['commodity', '商品'],
  ['crypto', '加密货币'],
  ['forex', '外汇'],
  ['index', '指数'],
  ['stock', '股票'],
];
export const flash = teachingArticles
  .slice(0, 9)
  .map((a, i) => ({
    id: a.id,
    article: a.id,
    code: a.assets[0],
    title: a.title,
    summary: a.summary,
    date: a.publishedAt,
    direction: ['正面', '中性', '负面'][i % 3],
    strength: i % 2 ? '中' : '高',
    status: 'sample',
  }));
export const symbolInfo = {
  NVDA: {
    blurb: '英伟达设计图形处理器、数据中心加速器及相关软件和网络产品。',
    related: ['AMD', 'MSFT', 'GOOGL'],
  },
  MSFT: { blurb: '微软经营生产力软件、云服务和计算设备业务。', related: ['AMZN', 'GOOGL', 'NVDA'] },
  AAPL: { blurb: '苹果开发消费电子产品、操作系统及配套服务。', related: ['MSFT', 'GOOGL'] },
};
export function sampleQuote(asset) {
  const { price, change, index } = asset;
  const data = Array.from({ length: 180 }, (_, i) => {
    const t = (i - 179) / 179;
    const base =
      price *
      (1 +
        t * (change / 100 + 0.055) +
        0.019 * (Math.sin(i * 0.19 + index) - Math.sin(179 * 0.19 + index)) +
        0.007 * (Math.sin(i * 1.33) - Math.sin(179 * 1.33)));
    const digits = price < 10 ? 5 : 2;
    return {
      date: new Date(Date.UTC(2026, 11, 21) - (179 - i) * 86400000).toISOString(),
      close: Number(base.toFixed(digits)),
      volume: Math.round(3500000 + 7000000 * Math.abs(Math.sin(i * 3.31 + index))),
    };
  });
  return { ...asset, points: data, asOf: data.at(-1).date, source: '教学样例', status: 'sample' };
}
export function sampleEvents() {
  const start = new Date();
  start.setUTCHours(13, 30, 0, 0);
  return [
    ['美国消费者价格指数', '经济', '美国', '0.2%', '0.3%', '—'],
    ['欧洲央行利率决议', '经济', '欧元区', '2.00%', '2.00%', '—'],
    ['英伟达季度财报', '财报', '美国', '—', '—', '—'],
    ['美国初请失业金人数', '经济', '美国', '219K', '222K', '—'],
    ['示例科技企业上市', 'IPO', '美国', '—', '—', '—'],
    ['美国零售销售数据', '经济', '美国', '0.3%', '0.2%', '—'],
  ].map(([name, type, country, previous, forecast, actual], i) => ({
    id: 'sample-' + i,
    name,
    type,
    country,
    previous,
    forecast,
    actual,
    time: new Date(+start + (i + 1) * 86400000).toISOString(),
    status: 'sample',
  }));
}
