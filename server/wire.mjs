const tags = [
  [/英伟达|黄仁勋|NVDA/i, 'NVDA'],
  [/AMD|超威/i, 'AMD'],
  [/苹果|iPhone/i, 'AAPL'],
  [/微软/, 'MSFT'],
  [/谷歌/, 'GOOGL'],
  [/亚马逊/, 'AMZN'],
  [/Meta|脸书/i, 'META'],
  [/特斯拉|马斯克/, 'TSLA'],
  [/摩根大通/, 'JPM'],
  [/埃克森/, 'XOM'],
  [/原油|油价|布伦特/, 'BREN'],
  [/黄金|金价/, 'XAU'],
  [/以太坊/, 'ETH'],
  [/比特币/, 'BTC'],
  [/欧元/, 'EURUSD'],
  [/日元/, 'USDJPY'],
  [/纳指|纳斯达克|科技股/, 'NDX'],
  [/道指|道琼斯/, 'DJI'],
  [/标普|美股|美联储/, 'SPX'],
  [/上证|沪指/, 'SSE'],
  [/恒生|恒指/, 'HSI'],
];
function classify(title) {
  const assets = tags.filter(([rx]) => rx.test(title)).map(([, code]) => code);
  const category = /分析师|分析认为|策略师|评论员|机构观点|研报|解读|预计|预测|展望|认为|首席经济学家/.test(title) ? "分析与观点" : /芯片|半导体|科技|模型|智能|AI|英伟达|特斯拉|微软|谷歌|苹果|OpenAI/i.test(title)
    ? '科技'
    : /央行|美联储|就业|通胀|GDP|关税|经济|利率/.test(title)
      ? '经济'
      : /银行|基金|证券|融资|债券/.test(title)
        ? '金融'
        : /政府|总统|国会/.test(title)
          ? '政治'
          : /袭击|冲突|战争|外交|以色列|伊朗/.test(title)
            ? '世界'
            : /公司|订单|企业|营收/.test(title)
              ? '商业'
              : '市场';
  const image =
    category === '科技'
      ? 'chips'
      : /能源|原油|石油|燃油/.test(title)
        ? 'energy'
        : category === '市场' || category === '金融'
          ? 'markets'
          : 'city';
  return { assets, category, image };
}
export async function wire(key, cached, requestText, clean) {
  const fast = key === 'live';
  const url = fast
    ? 'https://zhibo.sina.com.cn/api/zhibo/feed?zhibo_id=152&page=1&page_size=30'
    : 'https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=' + key + '&num=30&page=1';
  return cached(
    'wire:' + key,
    fast ? 60000 : 180000,
    async () => {
      const data = JSON.parse(await requestText(url, { timeout: 5 })).result.data;
      const rows = (fast ? data.feed.list : data).flatMap((row) => {
        const content = clean(fast ? row.rich_text : row.title);
        const title = fast ? content.match(/^【(.+?)】/)?.[1] || content.split('。')[0].slice(0, 78) : content;
        const summary = fast ? content.replace(/^【.+?】/, '') : clean(row.intro || row.summary).slice(0, 300);
        const time = fast ? Date.parse(row.create_time.replace(' ', 'T') + '+08:00') : Number(row.ctime) * 1000;
        const link = fast ? 'https://finance.sina.com.cn/7x24/' : row.url;
        if (!title || !time || !/^https:\/\/([a-z0-9-]+\.)*sina\.com\.cn\//i.test(link)) return [];
        return [
          {
            id: fast ? 'live-' + row.id : 'sina-' + row.docid.replace(/\W/g, ''),
            title,
            summary,
            body: [],
            publishedAt: new Date(time).toISOString(),
            source: fast ? '新浪快讯' : clean(row.media_name) || '新浪财经',
            url: link,
            ...classify(title+" "+summary),
          },
        ];
      });
      if (!rows.length) throw Error();
      return { rows };
    },
    () => ({ rows: [], status: 'sample' }),
  );
}
