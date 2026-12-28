import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  ChartCandlestick,
  ChartSpline,
  ChevronRight,
  Search,
  Sparkles,
  Zap,
  Maximize2,
} from 'lucide-react';
import {
  Link,
  ModelStatus,
  useAtlas,
  useResource,
  Panel,
  PriceChange,
  Spark,
  Status,
  num,
  pct,
  Empty,
  Loading,
  date,
  Modal,
  Tabs,
  imageFor,
} from './ui.jsx';
import { NewsRow } from './market.jsx';
const time = (d) =>
  new Date(d).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
const stamp = (d) => new Date(d).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
const price = (q, v = q.price) => num(v, q.price < 6 ? 4 : 2);
const badges = {
  SPX: ['S&P', '#d93446'],
  NDX: ['N', '#077fb2'],
  DJI: ['DJ', '#3254b8'],
  XAU: ['Au', '#b68728'],
  BTC: ['₿', '#ec921d'],
  EURUSD: ['€', '#4658cc'],
};
function Heading({ children, to }) {
  return (
    <div className="deck-head">
      <h2>{children}</h2>
      <Link to={to}>
        查看全部 <ChevronRight size={14} />
      </Link>
    </div>
  );
}
function Plot({ data, q, candles, intraday }) {
  const box = useRef(null);
  const [size, set] = useState([660, 245]),
    [idx, focus] = useState(null);
  useEffect(() => {
    const o = new ResizeObserver(([r]) => set([r.contentRect.width, r.contentRect.height]));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  const [w, h] = size;
  const width = w - (w < 450 ? 56 : 76),
    height = h - 59;
  const valid = candles && data.every((d) => d.high && d.low && d.open);
  const hi = Math.max(...data.map((p) => (valid ? p.high : p.close))),
    lo = Math.min(...data.map((p) => (valid ? p.low : p.close)));
  const x = (i) => 6 + (i * (width - 12)) / (data.length - 1),
    y = (v) => 10 + (height * (hi - v)) / (hi - lo || 1);
  const line = data.map((d, i) => (i ? 'L' : 'M') + x(i) + ',' + y(d.close)).join('');
  const color = data.at(-1).close >= data[0].close ? 'var(--good)' : 'var(--bad)';
  const vmax = Math.max(...data.map((d) => d.volume || 0), 1);
  const step = Math.max(1, (width / data.length) * 0.68);
  const cur = data[idx],
    ticks = w < 450 ? 4 : 6;
  const key = 'fill-' + React.useId().replaceAll(':', '');
  return (
    <div
      className="price-plot"
      ref={box}
      onPointerMove={(e) =>
        focus(
          Math.max(
            0,
            Math.min(
              data.length - 1,
              Math.round(
                ((e.clientX - box.current.getBoundingClientRect().left - 6) / (width - 12)) * (data.length - 1),
              ),
            ),
          ),
        )
      }
      onPointerLeave={() => focus(null)}
    >
      <svg width="100%" height="100%" aria-label={q.name + '价格图'}>
        <defs>
          <linearGradient id={key} x2="0" y2="1">
            <stop stopColor={color} stopOpacity=".34" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <path
              d={'M0 ' + (10 + (i * height) / 4) + 'h' + width}
              stroke="var(--line)"
              strokeDasharray="4 4"
            />
            <text x={w - 1} y={14 + (i * height) / 4} textAnchor="end">
              {num(hi - (i * (hi - lo)) / 4, q.price < 6 ? 4 : hi - lo < 10 ? 2 : 0)}
            </text>
          </g>
        ))}
        {Array.from({ length: Math.min(ticks, data.length) }, (_, i) => {
          const j = Math.round((i * (data.length - 1)) / (Math.min(ticks, data.length) - 1));
          return (
            <text key={j} textAnchor={i ? 'middle' : 'start'} x={i ? x(j) : 0} y={h - 3}>
              {intraday ? time(data[j].date) : stamp(data[j].date)}
            </text>
          );
        })}
        {data.map((d, i) => {
          const up = valid ? d.close >= d.open : d.close >= data[i - 1]?.close;
          const tint = up ? 'var(--good)' : 'var(--bad)';
          return (
            <g key={i} fill={tint}>
              {!!d.volume && (
                <rect
                  x={x(i) - step / 2}
                  width={step}
                  height={(24 * d.volume) / vmax}
                  y={h - 23 - (24 * d.volume) / vmax}
                  opacity={0.4}
                />
              )}
              {valid && (
                <>
                  <path stroke={tint} d={'M' + x(i) + ' ' + y(d.low) + 'V' + y(d.high)} />
                  <rect
                    x={x(i) - step / 2}
                    y={Math.min(y(d.open), y(d.close))}
                    width={step}
                    height={Math.max(1, Math.abs(y(d.open) - y(d.close)))}
                  />
                </>
              )}
            </g>
          );
        })}
        {!valid && (
          <>
            <path fill={'url(#' + key + ')'} d={line + 'V' + (h - 22) + 'H6Z'} />
            <path fill="none" stroke={color} strokeLinejoin="round" strokeWidth="2.2" d={line} />
            <circle cx={x(data.length - 1)} cy={y(data.at(-1).close)} r="7" fill={color} opacity={0.2} />
            <circle cx={x(data.length - 1)} cy={y(data.at(-1).close)} r="3.5" fill={color} />
          </>
        )}
        {cur && (
          <>
            <path
              stroke="var(--muted)"
              strokeDasharray="3 4"
              d={'M' + x(idx) + ' 0V' + (h - 22) + ' M0 ' + y(cur.close) + 'H' + width}
            />
            <circle cx={x(idx)} cy={y(cur.close)} r="4" fill={color} />
          </>
        )}
      </svg>
      {cur && (
        <div className="price-tip" style={x(idx) > w / 2 ? { left: 6 } : { right: 6 }}>
          <small>{intraday ? stamp(cur.date) + ' ' + time(cur.date) : cur.date.slice(0, 10)}</small>
          <b>收盘　{price(q, cur.close)}</b>
          {cur.high && (
            <>
              开盘　{price(q, cur.open)}
              <br />
              最高　{price(q, cur.high)}
              <br />
              最低　{price(q, cur.low)}
            </>
          )}
          {!!cur.volume && <span>成交量　{num(cur.volume, 0)}</span>}
        </div>
      )}
    </div>
  );
}
function Chart({ q }) {
  const span=(Date.parse(q.points.at(-1).date)-Date.parse(q.points[0].date))/86400000
const limit=[365,180,90,30].find(n=>span>=n-5)||7
const [desired, set] = useState(365),
    [candles, flip] = useState(false),
    [full, open] = useState(false);
  const days=Math.min(desired,limit); const end = Date.parse(q.points.at(-1).date);
  const minute = useResource(days === 1 ? 'series/' + q.code + '?v=' + q.fetchedAt : null);
  const intraday = days === 1 && minute.value?.points.length > 1;
  const data = intraday
    ? minute.value.points
    : q.points.filter((d) => Date.parse(d.date) >= end - Math.max(days, 7) * 86400000);
  const move = (data.at(-1).close / data[0].close - 1) * 100;
  const view = (
    <>
      <div className="chart-name">
        <Link to={'/asset/' + q.code}>
          {q.name} <span>{q.code}</span> <ArrowUpRight size={15} />
        </Link>
        <div className="plot-tools">
          <button aria-label="折线图" className={!candles ? 'chosen' : ''} onClick={() => flip(false)}>
            <ChartSpline size={17} />
          </button>
          {data.every((d) => d.open && d.high && d.low) && (
            <button aria-label="K 线图" className={candles ? 'chosen' : ''} onClick={() => flip(true)}>
              <ChartCandlestick size={17} />
            </button>
          )}
          {!full && (
            <button aria-label="放大图表" onClick={() => open(true)}>
              <Maximize2 size={15} />
            </button>
          )}
        </div>
      </div>
      <div className="bigprice">
        <strong>{price(q)}</strong>
        <PriceChange value={q.change} />
        <small>日涨跌</small>
      </div>
      <div className="plot-actions">
        <Tabs
          items={[
            ...(q.source === 'Yahoo Finance' ? [[1, '分时']] : []),
            [7, '1周'],
            [30, '1月'],
            [90, '3月'],
            [180, '6月'],
            [365, '1年'],
          ].filter(([n])=>n<=limit)}
          value={days}
          onChange={set}
        />
        <small hidden={days === 1 && !intraday}>
          区间 <b className={move >= 0 ? 'positive' : 'negative'}>{pct(move)}</b>
        </small>
      </div>
      {days === 1 && !intraday ? (
        <div className="price-plot">
          {minute.value || minute.error ? <Empty title="暂未取得分时数据" /> : <Loading />}
        </div>
      ) : (
        <Plot key={q.code + days} intraday={intraday} data={data} q={q} candles={candles} />
      )}
      <div className="chart-note">{days!==1&&<span>{data[0].date.slice(0,10)} – {data.at(-1).date.slice(0,10)}</span>}
        <span title="报价时间以本地时区显示，行情可能延迟">
          {q.status === 'online' ? '' : q.status === 'cached' ? '缓存 · ' : '教学 · '}
          {q.source}{' · '}
          {intraday ? (minute.value.status === 'cached' ? ' · 分时缓存' : ' · 5 分钟') : ''}　
          {q.asOf&&<>报价 {q.asOf.length===10?q.asOf:stamp(q.asOf)+' '+time(q.asOf)}</>} {q.fetchedAt&&<> · 抓取 {stamp(q.fetchedAt)} {time(q.fetchedAt)}</>}
        </span>
        <Link to={'/chat?code=' + q.code}>
          <Sparkles size={14} />
          研究解读
        </Link>
      </div>
    </>
  );
  return (
    <Panel className="main-chart">
      {view}
      {full && (
        <Modal wide title={q.name + ' · 历史行情'} onClose={() => open(false)}>
          {view}
        </Modal>
      )}
    </Panel>
  );
}
function Movers() {
  const { markets, state } = useAtlas();
  const [mode, set] = useState('涨幅榜');
  const { value } = useResource('market?all=1&t=' + (markets[0]?.fetchedAt || 0));
  const rows = (value || markets)
    .filter((q) => (mode === '自选' ? state.watchlist.includes(q.code) : q.type === '股票'))
    .sort((a, b) => (mode === '涨幅榜' ? -1 : 1) * (a.change - b.change));
  return (
    <Panel className="rank">
      <Heading to={mode === '自选' ? '/watchlist' : '/market'}>美股追踪</Heading>
      <Tabs items={['涨幅榜', '跌幅榜', '自选']} value={mode} onChange={set} />
      {rows.slice(0, 7).map((q) => (
        <Link className="mover" to={'/asset/' + q.code} key={q.code}>
          <b>
            {q.code}
            <small>{q.status !== 'online' ? (q.status === 'sample' ? '样例' : '缓存') : q.name}</small>
          </b>
          <Spark points={q.points} up={q.change >= 0} />
          <span>{price(q)}</span>
          <strong className={q.change >= 0 ? 'gain' : 'loss'}>{pct(q.change)}</strong>
        </Link>
      ))}
      {!rows.length &&
        (mode === '自选' ? (
          <Empty title="还没有自选标的">
            <Link className="plain-link" to="/market">
              浏览行情
            </Link>
          </Empty>
        ) : (
          <Loading />
        ))}
    </Panel>
  );
}
export function Dashboard() {
  const { feed, catalog, markets, navigate } = useAtlas();
  const [code, select] = useState('SPX'),
    [input, set] = useState('');
  const q = markets.find((a) => a.code === code);
  const fast = feed.filter((a) => a.id.startsWith('live-'));
  const headlines = feed.filter((a) => !a.id.startsWith('live-'));
  const leads = [
    ...new Map(
      headlines
        .slice(0, 30)
        .reverse()
        .map((a) => [a.image, a]),
    ).values(),
  ]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);
  return (
    <div className="dash">
      <h1 className="sr">市场简报</h1>
      <details className="freshness"><summary><span>延迟行情 · 定时更新</span><span>数据来源与更新频率</span></summary>
<p>页面可见时，首页行情和资讯每 65 秒检查一次。数据源可能另有延迟，抓取时间不等于成交时间。</p>
<p>常规行情缓存 5 分钟，加密货币 90 秒。欧元兑美元优先使用欧洲央行日参考汇率，每小时检查。快讯缓存 1 分钟，财经新闻 3 分钟，央行公告 15 分钟。</p>
<p>行情缺失时标记为缓存或教学样例。虚拟组合的教学快照不会跟随真实市场变动。</p></details>
<div className="tape">
        {(markets.length ? markets : catalog?.assets.slice(0, 6) || []).map((a) => (
          <button key={a.code} onClick={() => select(a.code)} aria-pressed={code === a.code} className="ticker">
            <span className="badge-line">
              <i style={{ background: badges[a.code][1] }}>{badges[a.code][0]}</i>
              {a.name}
              {a.status && a.status !== 'online' && <small>{a.status === 'cached' ? '缓存' : '样例'}</small>}
            </span>
            <b>{a.points ? price(a) : '—'}</b>
            <div>
              <PriceChange value={a.points ? a.change : null} />
              <Spark points={a.points} up={a.change >= 0} />
            </div>
          </button>
        ))}
      </div>
      <div className="dashboard-grid">
        {q ? (
          <Chart key={q.code} q={q} />
        ) : (
          <Panel className="main-chart">
            <Loading label="加载行情" />
          </Panel>
        )}
        <Panel className="stream">
          <Heading to={fast.length ? '/news?tab=fast' : '/news'}>
            <Zap size={17} fill="currentColor" />
            {fast.length || !feed.length ? '7×24 快讯' : '资讯动态'}{' '}
            <i className={fast[0]?.status === 'online' ? 'dot' : 'dot idle'} />
          </Heading>
          <div className="timeline">
            {!feed.length ? (
              <Loading />
            ) : (
              (fast.length ? fast : feed).slice(0, 24).map((a) => (
                <Link key={a.id} to={'/article/' + a.id}>
                  <time>
                    {time(a.publishedAt)} {a.status === 'online' ? '' : a.status === 'cached' ? '缓存' : '教学'}
                  </time>
                  <span>{a.title}</span>
                </Link>
              ))
            )}
          </div>
        </Panel>
        <Panel className="picks">
          <Heading to="/news">市场要闻</Heading>
          <div className="photo-grid">
            {leads.map((a) => (
              <Link to={'/article/' + a.id} key={a.id}>
                <img src={imageFor(a.image)} alt="" />
                <small>
                  {a.category}　·　{time(a.publishedAt)} {a.status === 'sample' ? '教学' : ''}
                </small>
                <h3>{a.title}</h3>
              </Link>
            ))}
          </div>
          {headlines
            .filter((a) => !leads.includes(a))
            .slice(0, 6)
            .map((a) => (
              <NewsRow key={a.id} article={a} />
            ))}
        </Panel>
        <div className="right-stack">
          <Panel className="quick-ai">
            <h2>
              <Sparkles size={18} />
              研究助手
            </h2><ModelStatus/>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate('/chat?q=' + encodeURIComponent(input.trim() || '总结今天的全球市场表现'));
              }}
            >
              <input
                placeholder="帮我总结今天的市场表现"
                aria-label="向 AI 提问"
                value={input}
                onChange={(e) => set(e.target.value)}
              />
              <button aria-label="开始研究">
                <ArrowRight size={17} />
              </button>
            </form>
          </Panel>
          <Movers />
        </div>
      </div>
    </div>
  );
}
export function News() {
  const { feed, catalog, state } = useAtlas();
  const [tab, show] = useState(new URLSearchParams(location.search).get('tab') === 'fast' ? '快讯' : '最新'),
    [category, pick] = useState('全部'),
    [query, search] = useState('');
  const localOnly = feed.length && feed.every((a) => a.status === 'sample');
  const rows = feed.filter(
    (a) =>
      (tab === '快讯'
        ? a.id.startsWith('live-')
        : tab === '关注'
          ? a.assets.some((c) => state.watchlist.includes(c)) ||
            state.preferences.interests.includes(a.category)
          : tab === '课堂案例'
            ? a.status === 'sample'
            : tab === '央行公告'
              ? a.source.includes('公告')
              : (localOnly || a.status !== 'sample') && !a.id.startsWith('live-')) &&
      (category === '全部' || a.category === category) &&
      (a.title + a.summary + a.assets.join(' ')).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <HeaderNews />
      <Panel className="data-panel">
        <div className="filterbar">
          <Tabs
            items={['最新', '快讯', '央行公告', '关注', '课堂案例']}
            value={tab}
            onChange={(v) => {
              show(v);
              pick('全部');
            }}
          />
          <label className="search-input">
            <Search size={16} />
            <input value={query} placeholder="筛选资讯" onChange={(e) => search(e.target.value)} />
          </label>
        </div>
        <Tabs items={catalog?.categories || []} value={category} onChange={pick} />
        {rows.length ? (
          rows.map((a, i) => <NewsRow withImage={i < 3 && tab !== '快讯'} key={a.id} article={a} />)
        ) : feed.length ? (
          <Empty title="没有匹配内容">
            <button
              className="plain-link"
              onClick={() => {
                search('');
                pick('全部');
                show('课堂案例');
              }}
            >
              查看课堂案例
            </button>
          </Empty>
        ) : (
          <Loading />
        )}
      </Panel>
    </>
  );
}
function HeaderNews() {
  return <h1 className="news-heading">财经资讯</h1>;
}
