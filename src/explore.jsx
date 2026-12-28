import {Distribution} from './distribution.jsx';
import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  ChevronRight,
  Coins,
  Heart,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { compareSeries, NewsRow } from './market.jsx';
import { Gate } from './workspace.jsx';
import {
  date,
  Empty,
  ErrorState,
  Header,
  HistoryChart,
  imageFor,
  Link,
  Loading,
  num,
  Panel,
  pct,
  SectionTitle,
  SourceLink,
  Status,
  Tabs,
  timestamp,
  request, useAtlas,
  useResource,
} from './ui.jsx';

export function Explore() {
  const { catalog, state, feed } = useAtlas();
  const links = [
    ['/strategies', '策略中心', '保存观察条件与查看历史'],
    ['/alpha', 'Alpha 快讯', '按标的和报道方向筛选事件'],
    ['/portfolio', '投资组合', '分析模拟持仓与配置'],
    ['/themes', '投资主题', '比较成分权重和基准'],
    ['/calendar', '财经日历', '关注数据、财报和上市事件'],
  ];
  const interests = state.preferences?.interests || [];
  const from = feed.filter(
    (a) => interests.includes(a.category) || a.assets.some((c) => state.watchlist?.includes(c)),
  );
  return (
    <>
      <Header
        eyebrow="探索"
        title="发现市场线索"
        description={interests.length ? '聚合你关注的话题和标的。' : '浏览热门主题，或设置兴趣以调整推荐。'}
        action={
          <Link to="/settings" className="button secondary">
            设置兴趣
          </Link>
        }
      />
      <div className="explore-links">
        {links.map(([to, title, desc]) => (
          <Link className="panel explore-link" to={to} key={to}>
            <h2>
              {title}
              <ArrowUpRight size={17} />
            </h2>
            <p>{desc}</p>
          </Link>
        ))}
      </div>
      <div className="asset-layout">
        <Panel className="data-panel">
          <SectionTitle title="为你推荐" />
          {(from.length ? from : feed).slice(0, 6).map((a) => (
            <NewsRow article={a} key={a.id} />
          ))}
        </Panel>
        <Panel className="data-panel">
          <SectionTitle title="关注标的" to="/watchlist" />
          {state.watchlist?.length ? (
            state.watchlist.map((c) => (
              <Link className="watch-line" to={'/asset/' + c} key={c}>
                <b>{c}</b>
                <span>{catalog?.assets.find((a) => a.code === c)?.name}</span>
                <ArrowRight size={15} />
              </Link>
            ))
          ) : (
            <Empty title="自选列表为空">
              <Link to="/market">浏览行情</Link>
            </Empty>
          )}
        </Panel>
      </div>
    </>
  );
}
export function Themes() {
  const { catalog } = useAtlas();
  return (
    <>
      <Header eyebrow="探索" title="投资主题" description="查看行业主题、成分权重及与标普 500 的对比。" />
      <div className="theme-grid">
        {catalog?.themes.map((t) => (
          <Link key={t.id} to={'/theme/' + t.id} className="theme-card panel">
            <img src={imageFor(t.image)} alt="" />
            <div>
              <Status status="sample" />
              <h2>{t.name}</h2>
              <p>{t.description}</p>
              <span>
                {Object.keys(t.weights).length} 个组成资产 <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
export function Theme({ id }) {
  const { catalog } = useAtlas();
  const theme = catalog?.themes.find((t) => t.id === id);
  const [range, setRange] = useState(30);
  const benchmark = useResource('quote/SPX');
  const quotes = useResource('market?all=1');
  const long = useResource(range > 365 ? 'long/' + id : null);
  if (!theme) return catalog ? <Empty title="找不到主题" /> : <Loading />;
  const composition = Object.entries(theme.weights).map(([code, weight]) => ({
    code,
    weight,
    asset: catalog.assets.find((a) => a.code === code),
    q: quotes.value?.find((q) => q.code === code),
  }));
  const day = (r) => r.date.slice(0, 10);
  const points = (q) => (range > 365 ? long.value?.find((a) => a.code === q?.code)?.points : q?.points);
  const prices = composition.map(({ q, weight }) => ({
    weight,
    map: new Map(points(q)?.map((row) => [day(row), row.close]) || []),
  }));
  const all = points(benchmark.value) || [];
  const start = Date.parse(all.at(-1)?.date) - (range - 1) * 86400000;
  const base = all.filter((r) => Date.parse(r.date) >= start && prices.every((p) => p.map.has(day(r))));
  const weighted = base.map((r) => ({
    date: r.date,
    close: prices.reduce((s, p) => s + (p.weight * p.map.get(day(r))) / p.map.get(day(base[0])), 0),
  }));
  const comparison = compareSeries(weighted, base, range);
  return (
    <>
      <Header
        eyebrow="投资主题"
        title={theme.name}
        description={theme.description}
        action={
          <Link className="button secondary" to="/themes">
            全部主题
          </Link>
        }
      />
      <Panel className="data-panel">
        <SectionTitle
          title="与标普 500 对比"
          action={
            <Tabs
              items={[
                [30, '1月'],
                [90, '3月'],
                [180, '6月'],
                [365, '1年'],
                [1095, '3年'],
                [1826, '5年'],
              ]}
              value={range}
              onChange={setRange}
            />
          }
        />
        <p className="muted">按课堂权重固定加权。行情日期取各成分的交集。</p>
        <div className="keyline">
          <span>主题</span>
          <span>标普 500</span>
          {comparison.length > 1 && (
            <small>
              {comparison[0].date.slice(0, 10)} 至 {comparison.at(-1).date.slice(0, 10)}
            </small>
          )}
        </div>
        {(range > 365 && !long.value && !long.error) || !quotes.value ? (
          <Loading />
        ) : (
          <HistoryChart points={comparison} second="benchmark" percent />
        )}
      </Panel>
      <Panel className="data-panel">
        <SectionTitle title="成分与权重" action={<Status status="sample" />} />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>标的</th>
                <th>最新报价</th>
                <th>来源</th>
                <th>权重</th>
              </tr>
            </thead>
            <tbody>
              {composition.map(({ code, weight, asset, q }) => (
                <tr key={code}>
                  <td>
                    <Link to={'/asset/' + code}>
                      {code} · {asset?.name}
                    </Link>
                  </td>
                  <td>{q ? num(q.price) : '—'}</td>
                  <td>{q?.source || '加载中'}</td>
                  <td>{weight}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>合计</th>
                <td />
                <td />
                <td>{composition.reduce((s, x) => s + x.weight, 0)}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>
    </>
  );
}
export function Alpha() {
  const { catalog, feed } = useAtlas();
  const [direction, setDirection] = useState('全部'),
    [code, setCode] = useState(''),
    [day, setDay] = useState(''),
    [detail, setDetail] = useState(null);
  const [source, choose] = useState('公开资讯');
  const signals = feed
    .filter((a) => a.status !== 'sample' && a.assets.length)
    .map((a) => {
      const copy=[...new Set([a.title,a.summary])].join(' ')
const pos =
        copy.match(
          /收涨|上涨|大涨|涨幅|走高|上调|增长|新高|反弹|突破|攀升|提振|飙升|回升|涨超|上升|增持|盈利|超预期|回暖|涨逾|涨[0-9]|涨至|上涨|创新高|surge[sd]?|gains?|rises?|rally|rose|climbs?|higher|grew|growth|increased/gi,
        ) || [];
      const neg =
        copy.match(
          /收跌|下跌|大跌|跌幅|走低|下调|下降|新低|回落|跌破|挫跌|重挫|暴跌|下滑|跌超|减持|跳水|亏损|不及预期|疲软|跌逾|跌[0-9]|跌至|falls?|fell|drop(?:s|ped)?|declin(?:e|ed|es)|slump|losses|lower|slid|downturn/gi,
        ) || [];
      return {
        ...a,
        date: a.publishedAt,
        article: a.id,
        code: a.assets.join(' · '),
        direction: pos.length === neg.length ? '中性' : pos.length > neg.length ? '正面' : '负面',
        words: [...new Set([...pos, ...neg])],
      };
    });
  const active = signals.length ? source : '课堂案例';
  const pool = (active === '公开资讯' ? signals : catalog?.flash || []).filter(
    (x) =>

      x.code.includes(code.trim().toUpperCase()) &&
      (!day || new Date(x.date).toLocaleDateString('sv-SE') === day),
  );
const list=pool.filter(x=>direction==='全部'||direction===x.direction)
 const counts=['正面','中性','负面'].map(label=>pool.filter(x=>x.direction===label).length)
  return (
    <>
      <Header
        eyebrow="探索"
        title="Alpha 快讯" 
        description="根据标题和摘要中涨跌词的出现次数标注报道语气，标的按关键词关联。方向不代表对后市的预测。"
      />
      <Panel className="data-panel">
        <SectionTitle
          title="事件筛选"
          action={
            <Tabs
              items={signals.length ? ['公开资讯', '课堂案例'] : ['课堂案例']}
              value={active}
              onChange={choose}
            />
          }
        />
        <div className="filterbar">
          <Tabs items={['全部', '正面', '中性', '负面']} value={direction} onChange={setDirection} />
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="输入资产代码" />
          <input aria-label="快讯日期" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          {day && (
            <button className="button secondary compact" onClick={() => setDay('')}>
              清除日期
            </button>
          )}
        </div>
<Distribution counts={counts} labels={['正面','中性','负面']} onSelect={setDirection} title="报道语气"/>
        {list.length ? (
          list.map((f) => (
            <div className="work-row" key={f.id}>
              <div className="work-info">
                <div>
                  <Status status={f.status} />{' '}
                  <span
                    className={
                      'pill ' +
                      (f.direction === '正面' ? 'active' : f.direction === '负面' ? 'closed' : 'draft')
                    }
                  >
                    {f.direction}
                  </span>{' '}
                  <span className="muted">
                    {f.code} · {date(f.date, true)}
                  </span>
                </div>
                <h3>
                  <Link to={'/article/' + f.article}>{f.title}</Link>
                </h3>
                {detail === f.id && (
                  <div className="flash-detail">
                    <p>{f.summary}</p>
                    <p>
                      {f.words
                        ? '报道命中词　' + (f.words.join('、') || '没有明确涨跌词')
                        : '教学案例中的方向为预设标签。'}
                    </p>
                    <div className="actions">
                      <Link className="plain-link" to={'/asset/' + f.code.split(' ')[0]}>
                        查看标的
                      </Link>
                      <Link
                        className="plain-link"
                        to={
                          '/chat?article=' +
                          f.id +
                          '&q=' +
                          encodeURIComponent('分析这条新闻与关联标的的关系，区分已确认事实和推测')
                        }
                      >
                        AI 深度分析
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              <button
                className="button secondary compact"
                onClick={() => setDetail(detail === f.id ? null : f.id)}
              >
                {detail === f.id ? '收起' : '查看分析'}
              </button>
            </div>
          ))
        ) : (
          <Empty title="没有匹配的快讯" />
        )}
      </Panel>
    </>
  );
}
export function Calendar() {
  const { state, perform, requireLogin } = useAtlas();
  const { value, error } = useResource('events');
  const [type, setType] = useState('全部'),
    [day, setDay] = useState(''),
    [source, setSource] = useState('全部');
  const rows =
    value?.filter(
      (x) =>
        (type === '全部' || x.type === type) &&
        (source === '全部' || (source === '公开事件' ? x.status !== 'sample' : x.status === 'sample')) &&
        (!day || new Date(x.time).toLocaleDateString('sv-SE') === day),
    ) || [];
  return (
    <>
      <Header
        eyebrow="探索"
        title="财经日历"
        description="查看经济数据、财报与 IPO 事件。时间按浏览器时区显示。仅有日期的中国事件于北京时间 09:00 提醒。"
      />
      <Panel className="data-panel">
        <div className="filterbar">
          <Tabs items={['全部', '经济', '财报', 'IPO']} value={type} onChange={setType} />
          <select aria-label="事件来源" value={source} onChange={(e) => setSource(e.target.value)}>
            <option>全部</option>
            <option>公开事件</option>
            <option>教学样例</option>
          </select>
          <input aria-label="事件日期" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          {day && (
            <button className="button secondary compact" onClick={() => setDay('')}>
              清除日期
            </button>
          )}
        </div>
        {error ? (
          <ErrorState error={error} />
        ) : !value ? (
          <Loading />
        ) : rows.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>时间</th>
                  <th>区域 / 事件</th>
                  <th>类别</th>
                  <th>前值</th>
                  <th>预测</th>
                  <th>实际</th>
                  <th>来源</th>
                  <th>日程</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.dateOnly ? r.day : date(r.time, true)}</td>
                    <td>
                      <strong>{r.name}</strong>
                      <small>{r.country}</small>
                    </td>
                    <td>{r.type}</td>
                    <td>{r.previous}</td>
                    <td>{r.forecast}</td>
                    <td>{r.actual}</td>
                    <td>
                      <Status status={r.status} />
                      {r.url && <SourceLink href={r.url}>{r.source}</SourceLink>}
                    </td>
                    <td>
                      {state.schedules?.some((t) => t.event?.id === r.id) ? (
                        <Link className="plain-link" to="/schedules">
                          已加入
                        </Link>
                      ) : Date.parse(r.time) > Date.now() ? (
                        <button
                          className="button secondary compact"
                          onClick={() => requireLogin(() => perform('schedule/event', { event: r.id }))}
                        >
                          加入日程
                        </button>
                      ) : (
                        <span className="muted">已过期</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="当前筛选没有事件" />
        )}
      </Panel>
    </>
  );
}
export function Watchlist() {
  const { state, catalog, perform, feed } = useAtlas();
  const [search, setSearch] = useState('');
  const [view, setView] = useState('关注标的');
  const watch = useResource(state.watchlist.length ? 'market?all=1' : null);
  const results = search.trim()
    ? catalog?.assets
        .filter((a) => (a.code + ' ' + a.name).toLowerCase().includes(search.trim().toLowerCase()))
        .slice(0, 10)
    : [];
  return (
    <>
      <Header eyebrow="个人中心" title="自选与收藏" description="固定你关心的标的，保存需要回看的文章。" />
      <Gate>
        <Panel className="data-panel">
          <div className="section-title">
            <Tabs items={['关注标的', '收藏文章']} value={view} onChange={setView} />
            <span className="muted">
              {view === '关注标的' ? state.watchlist.length + ' / 10' : state.bookmarks.length + ' 篇'}
            </span>
          </div>
          {view === '关注标的' ? (
            <>
              <label className="form-label">
                添加标的
                <input
                  placeholder="搜索代码或名称，如 NVDA"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              {results?.map((a) => (
                <div className="work-row" key={a.code}>
                  <div className="work-info">
                    <Link to={'/asset/' + a.code}>
                      <b>{a.code}</b> · {a.name}
                    </Link>
                  </div>
                  <button
                    className="button secondary compact"
                    onClick={() => perform('watchlist', { code: a.code })}
                  >
                    {state.watchlist.includes(a.code) ? '取消关注' : '关注'}
                  </button>
                </div>
              ))}
              {!search &&
                (state.watchlist.length ? (
                  state.watchlist.map((code) => (
                    <div className="work-row" key={code}>
                      <div className="work-icon">
                        <Star size={16} />
                      </div>
                      <div className="work-info">
                        <Link to={'/asset/' + code}>
                          <b>{code}</b> · {catalog?.assets.find((a) => a.code === code)?.name}
                        </Link>
                      </div>
                      {watch.value
                        ?.filter((q) => q.code === code)
                        .map((q) => (
                          <div className="actions" key={q.code}>
                            <Status status={q.status} />
                            <strong>{num(q.price, q.price < 6 ? 4 : 2)}</strong>
                            <span className={q.change >= 0 ? 'positive' : 'negative'}>{pct(q.change)}</span>
                          </div>
                        ))}
                      <button
                        className="button secondary compact"
                        onClick={() => perform('watchlist', { code })}
                      >
                        取消关注
                      </button>
                    </div>
                  ))
                ) : (
                  <Empty icon={Star} title="还没有自选标的" />
                ))}
            </>
          ) : feed.filter((a) => state.bookmarks.includes(a.id)).length ? (
            feed
              .filter((a) => state.bookmarks.includes(a.id))
              .map((article) => <NewsRow key={article.id} article={article} />)
          ) : (
            <Empty title="还没有收藏文章" />
          )}
        </Panel>
      </Gate>
    </>
  );
}
export function Discuss({ channel = 'global' }) {
  const { catalog, state, perform, requireLogin } = useAtlas();
  const [message, setMessage] = useState(''),
    [version, setVersion] = useState(0),
    [reply, setReply] = useState(null);
  const { value, error } = useResource('channel/' + channel + '?session=' + !!state.signedIn + '&v=' + version);
  useEffect(() => {
    setReply(null);
    setMessage('');
    const t = setInterval(() => setVersion((v) => v + 1), 15000);
    return () => clearInterval(t);
  }, [channel]);
  return (
    <>
      <Header eyebrow="讨论" title="市场讨论" description="发送的消息对当前个人空间可见，可随时撤回。" />
      <div className="discuss-layout">
        <Panel className="data-panel">
          <SectionTitle title="频道" />
          {catalog?.channels.map(([id, name]) => (
            <Link className={'chat-history ' + (id === channel ? 'chosen' : '')} to={'/discuss/' + id} key={id}>
              <span>#</span>
              {name}
            </Link>
          ))}
        </Panel>
        <Panel className="data-panel channel-panel">
          <SectionTitle title={'# ' + (catalog?.channels.find((c) => c[0] === channel)?.[1] || channel)} />
          {error && <ErrorState error={error} />}
          <div className="channel-messages">
            {value?.map((x) => (
              <div className="channel-message" key={x.id}>
                <div className="avatar">{x.author.slice(0, 1)}</div>
                <div>
                  <strong>{x.author}</strong> <small>{date(x.time, true)}</small>
                  {x.reply && <blockquote>{x.reply}</blockquote>}
                  <p>{x.text}</p>
                  <div className="message-actions">
                    {!!x.mine && (
                      <button
                        className="plain-link"
                        onClick={async () => {
                          if (await perform('retract', { id: x.id })) setVersion((v) => v + 1);
                        }}
                      >
                        撤回
                      </button>
                    )}
                    {!x.demo && (
                      <button
                        className="plain-link"
                        aria-label={x.liked ? '取消点赞' : '点赞'}
                        onClick={() =>
                          requireLogin(async () => {
                            if (await perform('channel/like', { id: x.id }, false)) setVersion((v) => v + 1);
                          })
                        }
                      >
                        <Heart size={14} fill={x.liked ? 'currentColor' : 'none'} />
                        {x.likes}
                      </button>
                    )}
                    <button
                      className="plain-link"
                      onClick={() => requireLogin(() => setReply(x.text.slice(0, 45)))}
                    >
                      <MessageCircle size={14} />
                      回复
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {reply && (
            <div className="context-strip">
              {reply}
              <button className="plain-link" onClick={() => setReply(null)}>
                取消回复
              </button>
            </div>
          )}
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              requireLogin(async () => {
                if (await perform('channel', { shared: true, text: message, channel, reply })) {
                  setMessage('');
                  setReply(null);
                  setVersion((v) => v + 1);
                }
              });
            }}
          >
            <input
              aria-label="频道消息"
              value={message}
              maxLength={500}
              placeholder="输入一条消息"
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <button className="button primary">
              <Send size={16} />
              发送消息
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
}
const options = [
  ['小于 5%', '5% 至 15%', '超过 15%'],
  ['不到半年', '半年至三年', '三年以上'],
  ['刚开始接触', '会阅读行情和财报', '有多个周期的研究经验'],
  ['当天复核', '观察一周', '按月复盘'],
  ['刚接触', '了解分散配置', '能够评估相关性'],
  ['每月不到一小时', '每周一至两小时', '每天跟踪'],
  ['希望波动很小', '接受阶段性波动', '可接受大幅波动'],
  ['优先控制短期回撤', '兼顾回撤与增长', '长期增长优先'],
];
const riskQuestions = [
  '你能接受的最大阶段回撤？',
  '持有研究组合的计划时长？',
  '你跟踪股票行情的熟悉程度？',
  '遇到市场快速下跌时的观察期限？',
  '你对资产配置的了解？',
  '你能投入多少时间跟踪风险？',
  '你对较高波动的接受度？',
  '你的研究目标更侧重长期还是短期？',
];
export function Settings() {
 const [test,setTest]=useState('')
 async function probe(){
 setTest('正在连接…')
 try{setTest((await request('model/test',{})).result);await refresh()}catch{setTest('连接检测未完成')}
 }
  const { state, catalog, perform,refresh } = useAtlas();
  const [view, setView] = useState('偏好'),
    [name, setName] = useState(state.preferences?.name ?? ''),
    [values, setValues] = useState({});
  useEffect(() => setName(state.preferences?.name ?? ''), [state.preferences?.name]);
  const prefs = state.preferences;
  return (
    <>
      <Header eyebrow="个人中心" title="账户与设置" description={state.guest?"免登录访客空间 · 数据与当前浏览器关联，清除站点数据后无法找回。":"管理云端账户资料、内容偏好和教学积分。"} />
      <Gate>
        <Panel className="data-panel">
          <Tabs items={['偏好', '积分任务', '风险偏好', '通知', 'AI 设置']} value={view} onChange={setView} />
          {view === '偏好' && (
            <div className="settings-body">
              <form
                className="inline-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  perform('preferences', { name });
                }}
              >
                <label className="form-label">
                  显示名称
                  <input
                    aria-label="显示名称"
                    value={name}
                    maxLength={28}
                    required
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <button className="button secondary">保存名称</button>
              </form>
              <h3>外观</h3>
              <Tabs
                items={[
                  ['light', '明亮'],
                  ['dark', '深色'],
                  ['system', '跟随系统'],
                ]}
                value={prefs.theme}
                onChange={(theme) => perform('preferences', { theme })}
              />
              <h3>关注话题</h3>
              <div className="asset-chips">
                {catalog?.categories.slice(1).map((c) => (
                  <button
                    key={c}
                    aria-pressed={prefs.interests.includes(c)}
                    className={'chip ' + (prefs.interests.includes(c) ? 'selected' : '')}
                    onClick={() =>
                      perform('preferences', {
                        interests: prefs.interests.includes(c)
                          ? prefs.interests.filter((x) => x !== c)
                          : [...prefs.interests, c],
                      })
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          {view === '积分任务' && (
            <div className="settings-body">
              <SectionTitle title={'积分余额 ' + state.credits} action={<Coins size={18} />} />
              <p className="muted">课堂积分起始为 200。每日任务按北京时间计算，领取后 7 天到期。</p>
              {state.missions.map((m) => (
                <div className="work-row" key={m.id}>
                  <div className="work-info">
                    <strong>{m.label}</strong>
                    <p>
                      {Math.min(m.current, m.goal)} / {m.goal} · +{m.amount} 积分
                    </p>
                  </div>
                  <button
                    className="button secondary compact"
                    disabled={m.claimed || m.current < m.goal}
                    onClick={() => perform('mission/claim', { id: m.id })}
                  >
                    {m.claimed ? '已领取' : '领取'}
                  </button>
                </div>
              ))}
              <h3>积分记录</h3>
              {state.ledger.map((x) => (
                <div key={x.id} className="work-row">
                  {x.label} · +{x.amount} · 到期 {date(x.expires, true)}
                </div>
              ))}
            </div>
          )}
          {view === '风险偏好' && (
            <form
              className="settings-body form-stack"
              onSubmit={(e) => {
                e.preventDefault();
                perform('risk', { values: riskQuestions.map((_, i) => Number(values[i])) });
              }}
            >
              <h3>八题风险观察练习</h3>
              {state.risk && (
                <p>
                  最近一次结果为 {state.risk.level}，得分 {state.risk.score}。
                </p>
              )}
              {riskQuestions.map((q, i) => (
                <label key={q}>
                  {q}
                  <select
                    required
                    value={values[i] || ''}
                    onChange={(e) => setValues({ ...values, [i]: e.target.value })}
                  >
                    <option value="">请选择</option>
                    {options[i].map((o, j) => (
                      <option key={o} value={j + 1}>
                        {o}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button className="button primary">
                <ShieldCheck size={16} />
                保存练习结果
              </button>
            </form>
          )}
          {view === '通知' && (
            <div className="settings-body">
              <SectionTitle title="日程通知" action={<Bell size={17} />} />
              <label className="check">
                <input
                  type="checkbox"
                  checked={prefs.notifications}
                  onChange={(e) => perform('preferences', { notifications: e.target.checked })}
                />
                在站内提示新运行结果
              </label>
              <Link className="plain-link" to="/schedules?view=history">
                查看运行记录 <ChevronRight size={14} />
              </Link>
            </div>
          )}
          {view === 'AI 设置' && (
            <div className="settings-body">
              <SectionTitle title="研究服务" action={<Sparkles size={17} />} />
              {!state.model?<p className="muted">访客可以检索行情、新闻和模拟持仓。此空间不调用站主的 Agnes 密钥。</p>:<><p>模型 {state.model || '未配置'}</p>
 <div className="actions"><button className="button secondary" disabled={test==='正在连接…'} onClick={probe}>测试模型连接</button><span role="status">{test}</span></div>
 <small className="muted">检测会向模型发送一条简短测试消息，不包含账户资料。</small>
              <p className="muted">
                使用 Agnes
                时，问题、最近两轮对话和相关数据摘要将发送到模型服务。分析投资组合时会包含持仓和盈亏。选择本地检索后，仅使用规则计算和公开数据，不发送问题给模型。
              </p>
              <Tabs
                label="研究方式"
                items={[
                  ['auto', '优先使用 Agnes'],
                  ['local', '仅本地检索'],
                ]}
                value={prefs.aiMode || 'auto'}
                onChange={(aiMode) => perform('preferences', { aiMode })}
              />
              <h3>模型回答详略</h3>
              <Tabs
                items={['简洁', '标准', '深入']}
                value={prefs.depth || '标准'}
                onChange={(depth) => perform('preferences', { depth })}
              />
              <p className="muted">模型不可用时自动切换为资料检索与计算。</p></>}
              <Link to="/chat" className="button secondary">
                试用研究助手
              </Link>
            </div>
          )}
        </Panel>
      </Gate>
    </>
  );
}
