import {Distribution} from './distribution.jsx';
import { Research } from './research.jsx';
import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChartNoAxesCombined,
  Clock3,
  Link2,
  Rss,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  useAtlas,
  useResource,
  Link,
  Panel,
  Status,
  Spark,
  PriceChange,
  Header,
  SectionTitle,
  Empty,
  Loading,
  ErrorState,
  HistoryChart,
  Tabs,
  SourceLink,
  date,
  timestamp,
  num,
  imageFor,
} from './ui.jsx';

const tabs = ['全部', '指数', '股票', '商品', '外汇', '加密货币'];
const ranges = [
  ['7', '1周'],
  ['30', '1月'],
  ['90', '3月'],
  ['180', '6月'],
  ['365', '1年'],
];
const quotePrice = (q) => num(q.price, q.price < 6 ? 4 : 2);
export function MarketStrip() {
  const { markets, catalog } = useAtlas();
  const list = markets.length ? markets : catalog?.assets.slice(0, 6) || [];
  return (
    <div className="market-strip">
      {list.map((a) => (
        <Link to={'/asset/' + a.code} key={a.code} className="ticker">
          <div className="ticker-top">
            <span>{a.name}</span>
            <span className="ticker-code">{a.code}</span>
          </div>
          <div className="ticker-body">
            <strong>{a.points ? quotePrice(a) : '—'}</strong>
            <PriceChange value={a.points ? a.change : null} />
          </div>
          <Spark points={a.points} up={a.change >= 0} />
          <div className="ticker-source">
            {a.status === 'sample'
              ? '教学'
              : a.status === 'cached'
                ? '缓存'
                : a.asOf
                  ? date(a.asOf)
                  : a.fetchedAt
                    ? date(a.fetchedAt)
                    : '更新中'}
          </div>
        </Link>
      ))}
    </div>
  );
}
export function NewsRow({ article, withImage = false }) {
  return (
    <Link className={'news-row ' + (withImage ? 'news-with-image' : '')} to={'/article/' + article.id}>
      {withImage && <img src={imageFor(article.image)} alt="" loading="lazy" />}
      <div>
        <span className="news-meta">
          {article.source} <span>·</span> {date(article.publishedAt, true)}{' '}
          {article.status === 'cached' && '· 缓存'} {article.status === 'sample' && '· 教学'}
        </span>
        <h3>{article.title}</h3>
        {withImage && <p>{article.summary}</p>}
      </div>
      <Chevron />
    </Link>
  );
}
function Chevron() {
  return <ArrowUpRight className="row-arrow" size={16} />;
}
export function Market() {
  const { value: quotes, error } = useResource('market?all=1');
  const { markets, catalog, state } = useAtlas();
  const [filter, setFilter] = useState('全部'),
    [search, setSearch] = useState(''),
    [view, setView] = useState('列表'),
    [sort, setSort] = useState('默认');
  const list = (quotes || markets).filter(
    (x) =>
      (filter === '全部' || x.type === filter) &&
      [x.code, x.name, x.sector].some((v) => v.toLowerCase().includes(search.toLowerCase())),
  );
  if (sort === '涨幅') list.sort((a, b) => b.change - a.change);
  if (sort === '跌幅') list.sort((a, b) => a.change - b.change);
  return (
    <>
      <Header eyebrow="市场" title="全球行情" description="跨资产报价、走势和行业表现。行情可能延迟。" />
      <MarketStrip />
      <Panel className="data-panel">
        <SectionTitle
          title="资产报价"
          action={<Tabs items={['列表', '热力图']} value={view} onChange={setView} label="行情视图" />}
        />
        <div className="filterbar">
          <Tabs items={tabs} value={filter} onChange={setFilter} label="资产类别" />
          <label className="search-input">
            <Search size={16} />
            <input placeholder="搜索名称或代码" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          <select aria-label="行情排序" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option>默认</option>
            <option>涨幅</option>
            <option>跌幅</option>
          </select>
        </div>
        <Distribution title={'日涨跌分布'+(list.some(x=>x.status==='sample')?' · 含教学数据':'')} counts={[list.filter(x=>x.change>0).length,list.filter(x=>x.change===0).length,list.filter(x=>x.change<0).length]} labels={['上涨','持平','下跌']} />
{error && <p className="inline-error">{error}</p>}
        {!list.length ? (
          <Empty title={quotes ? '没有匹配标的' : '报价加载中'} />
        ) : view === '列表' ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>标的</th>
                  <th>类别</th>
                  <th>价格</th>
                  <th>涨跌幅</th>
                  <th>近月走势</th>
                  <th>来源</th>
                </tr>
              </thead>
              <tbody>
                {list.map((q) => (
                  <tr key={q.code}>
                    <td>
                      <Link to={'/asset/' + q.code} className="asset-name">
                        <strong>{q.code}</strong>
                        {q.name}
                        {state.watchlist?.includes(q.code) && <Star size={12} fill="currentColor" />}
                      </Link>
                    </td>
                    <td>{q.type}</td>
                    <td>
                      {quotePrice(q)} {q.currency}
                    </td>
                    <td>
                      <PriceChange value={q.change} />
                    </td>
                    <td>
                      <Spark points={q.points} up={q.change >= 0} />
                    </td>
                    <td>
                      <Status status={q.status} />
                      <small>{q.source}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="heatmap">
            {list.map((q) => (
              <Link
                key={q.code}
                to={'/asset/' + q.code}
                style={{
                  background:
                    q.change >= 0
                      ? 'color-mix(in srgb, #378970 ' +
                        Math.min(55, 17 + Math.abs(q.change) * 8) +
                        '%, var(--paper))'
                      : 'color-mix(in srgb, #cc6951 ' +
                        Math.min(55, 17 + Math.abs(q.change) * 8) +
                        '%, var(--paper))',
                }}
              >
                <b>{q.code}</b>
                <span>{q.name}</span>
                <PriceChange value={q.change} />
              </Link>
            ))}
          </div>
        )}
      </Panel>
      <IndexCompare />
    </>
  );
}
function IndexCompare() {
  const { markets } = useAtlas();
  const [range, setRange] = useState('30');
  const a = markets.find((x) => x.code === 'SPX'),
    b = markets.find((x) => x.code === 'NDX');
  const rows = compareSeries(a?.points, b?.points, Number(range));
  return (
    <Panel className="data-panel">
      <SectionTitle
        title="标普 500 与纳斯达克 100"
        action={<Tabs items={ranges} value={range} onChange={setRange} />}
      />
      <p className="muted">按区间第一天归一化。绿色为纳斯达克 100，橙色为标普 500。</p>
      <HistoryChart
        points={rows.map((r) => ({ ...r, close: r.benchmark, benchmark: r.close }))}
        second="benchmark"
        percent
      />
    </Panel>
  );
}
export function sliceRange(points = [], days = 30) {
  const end = Date.parse(points.at(-1)?.date);
  return points.filter((p) => Date.parse(p.date) >= end - (days - 1) * 86400000);
}
export function compareSeries(points = [], other = [], count = 30) {
  const m = new Map(other.map((p) => [p.date.slice(0, 10), p.close]));
  const paired = sliceRange(
    points.filter((p) => m.has(p.date.slice(0, 10))),
    count,
  );
  if (!paired.length) return [];
  const base = paired[0].close,
    baseOther = m.get(paired[0].date.slice(0, 10));
  return paired.map((p) => ({
    date: p.date,
    close: (p.close / base - 1) * 100,
    benchmark: (m.get(p.date.slice(0, 10)) / baseOther - 1) * 100,
  }));
}
export function Article({ id }) {
  const { feed, state, perform, navigate, requireLogin, notify } = useAtlas();
  const article = feed.find((a) => a.id === id);
  const [version, setVersion] = useState(0),
    [comment, setComment] = useState('');
  const comments = useResource(
    article ? 'comments/' + id + '?v=' + version + '&session=' + state.signedIn : null,
  );
  useEffect(() => {
    if (!article || !state.signedIn) return;
    const timer = setTimeout(() => perform('read', { article: id }, false), 3000);
    return () => clearTimeout(timer);
  }, [id, !!article, state.signedIn]);
  if (!article)
    return feed.length ? (
      <Empty title="找不到这篇文章">
        <Link to="/">返回信息流</Link>
      </Empty>
    ) : (
      <Loading />
    );
  const saved = state.bookmarks?.includes(id);
  return (
    <div className="article-layout">
      <article className="article-main">
        <div className="article-nav">
          <Link to="/news">财经资讯</Link> <span>/</span> {article.category}
        </div>
        <div className="article-meta">
          <Status status={article.status} />
          <span>{article.source}</span>
          <span>
            <Clock3 size={14} />
            {date(article.publishedAt, true)}
          </span>
        </div>
        <h1>{article.title}</h1>
        <p className="article-dek">{article.summary || '请打开来源查看完整公告。'}</p>
        <div className="article-actions">
          <button
            className="button primary"
            onClick={() => requireLogin(() => navigate('/chat?article=' + id))}
          >
            <Sparkles size={17} />
            问研究助手
          </button>
          <button
            className="button secondary"
            onClick={() => requireLogin(() => perform('bookmark', { article: id }))}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            {saved ? '已收藏' : '收藏'}
          </button>
          <button
            className="button secondary"
            onClick={() =>
              navigator.clipboard
                .writeText(location.href)
                .then(() => notify('链接已复制'))
                .catch(() => notify('复制失败，请从地址栏复制'))
            }
          >
            <Link2 size={16} />
            分享
          </button>
        </div>
        {article.status !== 'sample' && article.url && (
          <p className="article-paragraph">
            <SourceLink href={article.url}>查看{article.source}原文</SourceLink>
          </p>
        )}
        {article.status === 'sample' && <img className="article-image" src={imageFor(article.image)} alt="" />}
        {article.body.map((p, i) => (
          <p className="article-paragraph" key={i}>
            {p}
          </p>
        ))}

        <Panel className="data-panel comment-panel">
          <SectionTitle title="文章评论" action={<small>仅当前私有空间可见</small>} />
          {comments.value?.length ? (
            comments.value.map((item) => (
              <div className="comment" key={item.id}>
                <b>{item.author}</b> <small>{date(item.time, true)}</small>
                <p>{item.text}</p>
                {!!item.mine && (
                  <button
                    className="plain-link"
                    onClick={async () => {
                      if (await perform('retract', { id: item.id })) setVersion((v) => v + 1);
                    }}
                  >
                    撤回
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="muted">还没有课堂评论。</p>
          )}
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              requireLogin(async () => {
                if (await perform('comment', { article: id, text: comment, shared: true })) {
                  setComment('');
                  setVersion((v) => v + 1);
                }
              });
            }}
          >
            <input
              aria-label="评论内容"
              value={comment}
              maxLength={500}
              onChange={(e) => setComment(e.target.value)}
              placeholder="写下你的看法"
              required
            />
            <button className="button primary">发表评论</button>
          </form>
        </Panel>
      </article>
      <aside>
        <Panel className="data-panel">
          <SectionTitle title="关联标的" />
          {!article.assets.length && <p className="muted">未匹配到跟踪标的</p>}
          <div className="asset-chips">
            {article.assets.map((code) => (
              <Link className="chip" key={code} to={'/asset/' + code}>
                {code}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </Panel>
        <Panel className="data-panel">
          <SectionTitle title="相关资讯" />
          {feed
            .filter(
              (a) =>
                a.id !== id &&
                (a.category === article.category || a.assets.some((v) => article.assets.includes(v))),
            )
            .slice(0, 4)
            .map((a) => (
              <NewsRow key={a.id} article={a} />
            ))}
        </Panel>
      </aside>
    </div>
  );
}
export function Asset({ code }) {
  const { value: q, error } = useResource('quote/' + code);
  const { feed, state, navigate, perform, requireLogin } = useAtlas();
  const [range, setRange] = useState('90'),
    [view, setView] = useState(
      new URLSearchParams(location.search).get('view') === 'financials' ? '财务' : '概览',
    ),
    [statement, setStatement] = useState('利润表'),
    [period, setPeriod] = useState('季度'),
    [sample, setSample] = useState(false);
  const reports = useResource(view === '财务' ? 'financials/' + code : null);
  if (!q) return error ? <ErrorState error={error} /> : <Loading label={'加载 ' + code + ' 行情'} />;
  const quote = sample ? q.sample : q;
  const span=(Date.parse(quote.points.at(-1).date)-Date.parse(quote.points[0].date))/86400000
const periods=ranges.filter(([n],i)=>!i||span>=Number(n)-5)
const selectedRange=periods.find(([n])=>n===range)?.[0]||periods.at(-1)[0]
const selectedPoints = sliceRange(quote.points, Number(selectedRange));
  const followed = state.watchlist?.includes(code);
  const nav =
    q.type === '股票' ? ['概览', '财务', '股息', '新闻', '公司', '高级研究'] : ['概览', '新闻', '资产简介'];
  const ask = () => requireLogin(() => navigate('/chat?code=' + code));
  return (
    <>
      <Header
        eyebrow={q.type + ' / ' + q.sector}
        title={q.name + ' · ' + q.code}
        action={
          <div className="actions">
            <button
              className="button secondary"
              onClick={() => requireLogin(() => perform('watchlist', { code, add: !followed }))}
            >
              <Star size={17} fill={followed ? 'currentColor' : 'none'} />
              {followed ? '已关注' : '加入自选'}
            </button>
            <button className="button primary" onClick={ask}>
              <Sparkles size={17} />
              分析标的
            </button>
          </div>
        }
      />
      <div className="asset-layout">
        <Panel className="data-panel asset-detail">
          <Tabs items={nav} value={view} onChange={setView} label="标的详情" />
          {view === '概览' && (
            <>
              <div className="quote-heading">
                <div>
                  <strong>{quotePrice(quote)}</strong>
                  <span>{quote.currency}</span>
                  <PriceChange value={quote.change} />
                </div>
                <Status status={quote.status} />
              </div>
              <div className="subheading">
                <span>
                  {quote.sourceUrl ? (
                    <SourceLink href={quote.sourceUrl}>{quote.source}</SourceLink>
                  ) : (
                    quote.source
                  )}{' '}
                  · {timestamp(quote.asOf ?? quote.fetchedAt)}
                </span>
                <button className="plain-link" onClick={() => setSample(!sample)}>
                  {sample ? '查看公开行情' : '切换教学图表'}
                </button>
              </div>
              <div className="chart-controls">
                <Tabs items={periods} value={selectedRange} onChange={setRange} label="图表周期" />
              </div>
              <small className="muted">{selectedPoints[0].date.slice(0,10)} – {selectedPoints.at(-1).date.slice(0,10)}</small><HistoryChart points={selectedPoints} />
              <div className="metric-row">
                {[
                  ['最近收盘', quote.points.at(-1)?.close],
                  ['区间最高', Math.max(...selectedPoints.map((r) => r.high ?? r.close))],
                  ['区间最低', Math.min(...selectedPoints.map((r) => r.low ?? r.close))],
                ].map(([label, v]) => (
                  <div key={label}>
                    <small>{label}</small>
                    <b>{num(v, q.price < 6 ? 4 : 2)}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          {view === '财务' && (
            <>
              <div className="chart-controls">
                <Tabs
                  items={['利润表', '资产负债表', '现金流量表']}
                  value={statement}
                  onChange={setStatement}
                />
                <Tabs items={['季度', '年度']} value={period} onChange={setPeriod} />
              </div>
              {!reports.value && !reports.error ? (
                <Loading label="加载公开财报" />
              ) : reports.value?.groups.length ? (
                <PublicFinancials report={reports.value} statement={statement} period={period} />
              ) : code === 'NVDA' ? (
                <Financials statement={statement} period={period} />
              ) : (
                <Empty title="该标的暂无财务数据" />
              )}
            </>
          )}
          {view === '股息' &&
            (q.dividends?.length ? (
              <>
                <div className="section-title">
                  <h2>近一年现金股息</h2>
                  <Status status={q.status} />
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>日期</th>
                        <th>每股派息</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.dividends.map((r) => (
                        <tr key={r.date}>
                          <td>{r.date.slice(0, 10)}</td>
                          <td>
                            {num(r.amount, 4)} {q.currency}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {q.sourceUrl && <SourceLink href={q.sourceUrl}>{q.source}</SourceLink>}
              </>
            ) : (
              <Empty title="近一年未取得股息记录">
                <SourceLink href={q.sourceUrl ?? 'https://finance.yahoo.com/'}>查看报价来源</SourceLink>
              </Empty>
            ))}
          {view === '新闻' && (
            <div>
              {feed.some((a) => a.assets.includes(code)) ? (
                feed.filter((a) => a.assets.includes(code)).map((a) => <NewsRow key={a.id} article={a} />)
              ) : (
                <Empty title="当前资讯中没有匹配标的">
                  <Link to="/news" className="plain-link">
                    浏览全部资讯
                  </Link>
                </Empty>
              )}
            </div>
          )}
          {['公司', '资产简介'].includes(view) && (
            <div className="reading-block">
              <h2>{q.name}</h2>
              <p>{q.info.blurb}</p>
              <p className="muted">
                {q.sector} · {q.currency}
              </p>
            </div>
          )}
          {view === '高级研究' && <Research q={q} />}
        </Panel>
        <aside>
          <Panel className="data-panel">
            <SectionTitle title="标的概览" />
            <p className="muted">{q.info.blurb}</p>
            <div className="asset-chips">
              {q.info.related.map((c) => (
                <Link className="chip" key={c} to={'/asset/' + c}>
                  {c}
                </Link>
              ))}
            </div>
          </Panel>
          {code === 'NVDA' && (
            <Panel className="data-panel">
              <SectionTitle title="教学价格快照" />
              <p className="muted">用于日程阈值与策略验证。当前 {state.demoPrice ?? 124} 美元。</p>
              <Tabs
                items={[
                  [124, '124 美元'],
                  [125, '125 美元'],
                ]}
                value={state.demoPrice ?? 124}
                onChange={(price) => requireLogin(() => perform('demo-price', { price }))}
              />
            </Panel>
          )}
          <Panel className="data-panel">
            <SectionTitle title="相关新闻" />
            {!feed.some((a) => a.assets.includes(code)) && (
              <Link className="plain-link" to="/news">
                查看全球市场要闻
              </Link>
            )}
            {feed
              .filter((a) => a.assets.includes(code))
              .slice(0, 3)
              .map((a) => (
                <NewsRow key={a.id} article={a} />
              ))}
          </Panel>
        </aside>
      </div>
    </>
  );
}
function Financials({ statement, period }) {
  const values = {
    利润表: [
      ['营业收入', 28, 32, 35],
      ['毛利', 19, 22, 24],
      ['净利润', 12, 14, 16],
    ],
    资产负债表: [
      ['总资产', 66, 71, 75],
      ['总负债', 21, 22, 23],
      ['股东权益', 45, 49, 52],
    ],
    现金流量表: [
      ['经营活动现金流', 12, 15, 17],
      ['投资活动现金流', -3, -4, -5],
      ['融资活动现金流', -2, -5, -6],
    ],
  };
  return (
    <>
      <div className="section-title">
        <h2>{statement}</h2>
        <Status status="sample" />
      </div>
      <p className="muted">单位为十亿美元。下列数字用于测试报表切换。</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>项目</th>
              {(period === '季度'
                ? ['教学 Q1', '教学 Q2', '教学 Q3']
                : ['教学年 1', '教学年 2', '教学年 3']
              ).map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values[statement].map(([label, ...cells]) => (
              <tr key={label}>
                <th>{label}</th>
                {cells.map((x, i) => (
                  <td key={i}>{num(period === '季度' ? x : x * 4, 1)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function PublicFinancials({ report, statement, period }) {
  const data = report.groups.find((g) => g.name === statement)?.periods[period];
  if (!data?.dates.length) return <Empty title="目前无对应期间的披露" />;
  return (
    <>
      <div className="section-title">
        <h2>{statement}</h2>
        <Status status={report.status} />
      </div>
      <p className="muted">单位为十亿美元。带 * 的季度流量以同一财年累计数相减。各行取最近可用报告。</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>项目</th>
              {data.dates.map((d) => (
                <th key={d}>{d}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.label}>
                <th>{row.label}</th>
                {row.items.map((item, i) => (
                  <td key={data.dates[i]}>
                    {item ? num(item.value / 1e9, 2) + (item.derived ? '*' : '') : '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SourceLink href={report.url}>{report.source}</SourceLink>
    </>
  );
}
