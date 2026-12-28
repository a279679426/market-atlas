import {fetchText} from './http.mjs';
import { chinaDates } from './calendar.mjs';
import { research } from './research.mjs';
import { wire } from './wire.mjs';

import { XMLParser } from 'fast-xml-parser';
import { readFinancials } from './reports.mjs';
import { assets, sampleQuote, teachingArticles, sampleEvents } from './catalog.mjs';
const xml = new XMLParser({ ignoreAttributes: false, processEntities: false });
const array = (value) => (value == null ? [] : Array.isArray(value) ? value : [value]);
const clean = (value) =>
  String(value ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(
      /&(amp|lt|gt|quot|apos|nbsp|#39);/g,
      (_, key) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" })[key],
    )
    .replace(/\s+/g, ' ')
    .trim();

import seed from './quotes.json'
export const requestText=fetchText
const memory=new Map(),news=new Map()
export function createSources(){
 const offline=false
 const read={get:k=>memory.get(k)||seed[k]}
 const store={run:(k,value,fetched)=>{if(memory.size>=160)memory.delete(memory.keys().next().value);memory.set(k,{value,fetched})}}
  const inflight = new Map();
  async function cached(key, ttl, loader, fallback) {
    if (offline) return fallback();
    const row = read.get(key);
    if (row && Date.now() - row.fetched < ttl)
      return { ...JSON.parse(row.value), fetchedAt: new Date(row.fetched).toISOString(), status: 'online' };
    if (inflight.has(key)) return inflight.get(key);
    const task = (async () => {
      try {
        const value = await loader();
        const fetched = Date.now();
        store.run(key, JSON.stringify(value), fetched);
        return { ...value, fetchedAt: new Date(fetched).toISOString(), status: 'online' };
      } catch {
        if (row)
          return { ...JSON.parse(row.value), fetchedAt: new Date(row.fetched).toISOString(), status: 'cached' };
        return fallback();
      } finally {
        inflight.delete(key);
      }
    })();
    inflight.set(key, task);
    return task;
  }
  const chart = async (asset, range = '1y', interval = '1d') => {
    const url =
      'https://query1.finance.yahoo.com/v8/finance/chart/' +
      encodeURIComponent(asset.ticker) +
      '?range=' +
      range +
      '&interval=' +
      interval +
      '&events=div';
    const data = JSON.parse(await requestText(url));
    const result = data.chart?.result?.[0];
    if (!result) throw Error('行情未返回');
    const raw = result.indicators.quote[0];
    const points = result.timestamp
      .map((time, i) => ({
        date: new Date(time * 1000).toISOString(),
        open: raw.open[i],
        high: raw.high[i],
        low: raw.low[i],
        close: raw.close[i],
        volume: raw.volume?.[i],
      }))
      .filter((p) => typeof p.close === 'number' && p.close > 0);
    const last = points.at(-1),
      prev = points.at(-2);
    if (!last || !prev) throw Error('行情序列不足');
    const price = result.meta.regularMarketPrice ?? last.close;
    const dividends = Object.values(result.events?.dividends || {})
      .map((d) => ({ date: new Date(d.date * 1000).toISOString(), amount: d.amount }))
      .reverse();
    return {
      ...asset,
      points,
      dividends,
      price,
      change: (price / prev.close - 1) * 100,
      asOf: new Date((result.meta.regularMarketTime ?? Date.parse(last.date) / 1000) * 1000).toISOString(),
      source: 'Yahoo Finance',
      sourceUrl: 'https://finance.yahoo.com/quote/' + encodeURIComponent(asset.ticker) + '/',
    };
  };
  async function coinbase(asset) {
    const url = 'https://api.exchange.coinbase.com/products/' + asset.ticker + '/candles?granularity=86400';
    const [raw, spot] = await Promise.all([
      requestText(url),
      requestText('https://api.coinbase.com/v2/prices/' + asset.ticker + '/spot'),
    ]);
    const points = JSON.parse(raw)
      .map(([time, low, high, open, close, volume]) => ({
        date: new Date(time * 1000).toISOString(),
        open,
        high,
        low,
        close,
        volume,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const price = Number(JSON.parse(spot).data.amount);
    if (!price || points.length < 2) throw Error('价格数据不足');
    return {
      ...asset,
      points,
      price,
      change: (price / points.at(-2).close - 1) * 100,
      asOf: null,
      source: 'Coinbase',
      sourceUrl: 'https://exchange.coinbase.com/trade/' + asset.ticker,
    };
  }
  async function ecb(asset) {
    const document = xml.parse(
      await requestText('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml'),
    );
    const points = array(document['gesmes:Envelope']?.Cube?.Cube)
      .map((day) => ({
        date: day['@_time'],
        close: Number(array(day.Cube).find((x) => x['@_currency'] === 'USD')?.['@_rate']),
      }))
      .filter((p) => p.close)
      .reverse();
    if (points.length < 2) throw Error('参考汇率数据不足');
    const last = points.at(-1);
    return {
      ...asset,
      points,
      price: last.close,
      change: (last.close / points.at(-2).close - 1) * 100,
      asOf: last.date,
      source: '欧洲央行日参考汇率',
      sourceUrl: 'https://www.ecb.europa.eu/stats/eurofxref/',
    };
  }
  async function quote(code) {
    const a = assets.find((asset) => asset.code === code);
    if (!a) return null;
    return cached(
      'ohlc:' + code,
      a.type === '加密货币' ? 90_000 : code === 'EURUSD' ? 3_600_000 : 300_000,
      () => {
        if (a.type === '加密货币') return coinbase(a).catch(() => chart(a));
        if (code === 'EURUSD') return ecb(a).catch(() => chart(a));
        return chart(a);
      },
      () => sampleQuote(a),
    );
  }
const archive=id=>news.get(id)
  async function articles() {
    const [live, world, markets, fed, europe] = await Promise.all([
      ...['live', '2516', '2515'].map((key) => wire(key, cached, requestText, clean)),
      cached(
        'news:fed',
        900_000,
        async () => {
          const fp = xml.parse(await requestText('https://www.federalreserve.gov/feeds/press_all.xml'));
          const rows = array(fp.rss?.channel?.item)
            .slice(0, 18)
            .map((item, i) => {
              const url = String(item.link ?? '');
              const emergency = /monetary policy|fomc|implementation|rate/i.test(String(item.title));
              return {
                id: 'fed-' + url.match(/[a-z]+\d{8}[a-z0-9]*\.htm/i)?.[0]?.replace('.htm', ''),
                title: clean(item.title),
                summary: clean(item.description),
                body: [],
                publishedAt: new Date(item.pubDate).toISOString(),
                category: emergency ? '经济' : '金融',
                source: '美联储公告',
                url,
                assets: emergency ? ['SPX', 'EURUSD', 'XAU'] : ['JPM', 'SPX'],
                image: 'city',
                index: i,
              };
            })
            .filter(
              (a) =>
                a.url.startsWith('https://www.federalreserve.gov/') && !a.id.includes('undefined') && a.title,
            );
          if (!rows.length) throw Error('新闻源为空');
          return { rows };
        },
        () => ({ rows: [], status: 'sample' }),
      ),
      cached(
        'news:ecb',
        900_000,
        async () => {
          const doc = xml.parse(await requestText('https://www.ecb.europa.eu/rss/press.html'));
          const rows = array(doc.rss?.channel?.item)
            .slice(0, 12)
            .flatMap((item) => {
              const url = String(item.link ?? '');
              const dateValue = Date.parse(item.pubDate);
              if (!url.startsWith('https://www.ecb.europa.eu/') || !Number.isFinite(dateValue)) return [];
              const slug = url
                .split('/')
                .at(-1)
                .split('?')[0]
                .replace(/[^a-z0-9-]/gi, '-');
              return [
                {
                  id: 'ecb-' + slug,
                  title: clean(item.title),
                  summary: clean(item.description),
                  body: [],
                  publishedAt: new Date(dateValue).toISOString(),
                  category: '经济',
                  source: '欧洲央行公告',
                  url,
                  assets: ['EURUSD', 'USDJPY'],
                  image: 'city',
                },
              ];
            });
          if (!rows.length) throw Error('央行公告为空');
          return { rows };
        },
        () => ({ rows: [], status: 'sample' }),
      ),
    ]);
    const published = [live, world, markets, fed, europe]
      .flatMap((feed) => feed.rows.map((a) => ({ ...a, status: feed.status, fetchedAt: feed.fetchedAt })))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    if (offline) return teachingArticles;
for(const row of published)news.set(row.id,{...row,status:'cached'})
while(news.size>900)news.delete(news.keys().next().value)
const rows=published
    return [...rows.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), ...teachingArticles];
  }
  async function events() {
    const [bea, ...extra] = await Promise.all([
      cached(
        'events:bea',
        21600000,
        async () => {
          const url = 'https://apps.bea.gov/API/signup/release_dates.json';
          const data = JSON.parse(await requestText(url));
          const labels = {
            'Gross Domestic Product': '国内生产总值（GDP）',
            'Personal Income and Outlays': '个人收入与支出（含 PCE）',
            'U.S. International Trade in Goods and Services': '美国商品和服务贸易',
            'Gross Domestic Product by State and Personal Income by State': '各州 GDP 与个人收入',
          };
          const rows = Object.entries(data).flatMap(([name, value], i) =>
            [...new Set(value.release_dates ?? [])].flatMap((time, j) => {
              const parsed = Date.parse(time);
              if (!Number.isFinite(parsed)) return [];
              return [
                {
                  id: 'bea-' + i + '-' + j,
                  name: labels[name] ?? name,
                  type: '经济',
                  country: '美国',
                  previous: '—',
                  forecast: '—',
                  actual: '—',
                  time: new Date(parsed).toISOString(),
                  source: '美国经济分析局',
                  url: 'https://www.bea.gov/news/schedule',
                },
              ];
            }),
          );
          if (!rows.length) throw Error('日历为空');
          return { rows };
        },
        () => ({ rows: [], status: 'sample' }),
      ),
      ...['APPLY_DATE', 'LISTING_DATE', 'APPOINT_PUBLISH_DATE'].map((sort) =>
        chinaDates(sort, cached, requestText),
      ),
    ]);
    const earliest = Date.now() - 86400000,
      latest = Date.now() + 95 * 86400000;
    const online = bea.rows
      .filter((row) => Date.parse(row.time) >= earliest && Date.parse(row.time) <= latest)
      .map((row) => ({ ...row, status: bea.status }));
    return [
      ...online,
      ...extra.flat().filter((r) => Date.parse(r.time) >= earliest && Date.parse(r.time) <= latest),
      ...sampleEvents(),
    ].sort((a, b) => a.time.localeCompare(b.time));
  }
  async function historyFor(code, range) {
    const a = assets.find((a) => a.code === code);
    if (!a || !['1d', '5y'].includes(range)) return null;
    return cached(
      'series:' + code + range,
      range === '5y' ? 43200000 : 90000,
      async () => {
        const result = await chart(a, range, range === '5y' ? '1d' : '5m');
        return { points: result.points, code, source: result.source };
      },
      () => ({ status: 'error', code, points: [] }),
    );
  }
  return {
    historyFor,
    research: (code) => research(code, cached, requestText),
    archive,
    quote,
    articles,
    events,
    financials: (code) => readFinancials(code, requestText, cached),
  };
}
