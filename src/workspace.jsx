import {ModelStatus} from './ui.jsx';
import {draftFrom} from './observe.mjs';
import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  Check,
  ChevronRight,
  CircleStop,
  Clock3,
  FileText,
  History,
  MessageCircle,
  Pause,
  Pencil,
  Play,
  Plus,
  Send,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { sampleQuote, assets as sampleAssets } from '../server/catalog.mjs';
import {
  date,
  dollars,
  Empty,
  Header,
  HistoryChart,
  Link,
  Modal,
  num,
  Panel,
  pct,
  PriceChange,
  request,
  SectionTitle,
  Status,
  Tabs,
  timestamp,
  useAtlas,
  useResource,
} from './ui.jsx';

export function Gate({children}){
 const {state}=useAtlas()
 return state.signedIn?children:<Panel><p className="muted">正在连接个人工作台…</p></Panel>
}
const promptGroups = {
  商业: ['比较苹果与微软的商业模式', '哪些新闻涉及企业资本开支？'],
  金融: ['最近有哪些美联储公告？', '利率如何影响黄金和美元？'],
  股票: ['结合英伟达最新行情梳理相关报道', '苹果最新股价来自哪里？'],
  资讯: ['今天有哪些全球市场新闻？', '梳理近期发布的通胀消息'],
  市场: ['用数据解释当前市场有哪些分化', '比特币价格来自哪个来源？'],
  科技: ['芯片交期变化对英伟达意味着什么？', '如何核对云服务商的资本开支？'],
  组合: ['我的组合浮动盈亏是多少？', '我的持仓中权重最高的是哪只股票？'],
};
export function Chat({ params }) {
  const { state, feed, catalog, navigate, requireLogin, refresh, notify, perform } = useAtlas();
  const id = params.get('thread'),
    article = params.get('article'),
    code = params.get('code'),
    context = params.get('context');
  const thread = state.threads?.find((t) => t.id === id);
  const source = feed.find((a) => a.id === article);
  const asset = catalog?.assets.find((a) => a.code === code);
  const [input, setInput] = useState(
      params.get('q') ||
        (code
          ? '请分析 ' + code + ' 的走势与近期相关新闻'
          : article
            ? '梳理这篇报道的关键事实、关联标的与不确定性'
            : context === 'portfolio'
              ? '请分析我的持仓和浮动盈亏'
              : ''),
    ),
    [pending, setPending] = useState(null),
    [category, setCategory] = useState('市场'),
    [draft, setDraft] = useState(null);
  async function send(e) {
    e.preventDefault();
    if (!input.trim() || pending) return;
    const question = input.trim();
    requireLogin(async () => {
      setPending(question);
      setInput('');
      try {
        const result = await request('chat', {
          question,
          article,
          code,
          context,
          valuation: params.get('valuation'),
          thread: id,
        });
        await refresh();
        navigate('/chat?thread=' + result.thread, { keepScroll: true });
      } catch (error) {
        notify(error.message, 'error');
        setInput(question);
      } finally {
        setPending(null);
      }
    });
  }
  useEffect(() => {
    if (pending || thread?.messages.length)
      document.querySelector('.chat-end')?.scrollIntoView({ block: 'nearest' });
  }, [pending, thread?.messages.length]);
  return (
    <>
      <Header
        eyebrow="研究"
        title="研究助手"
        action={
          <Link className="button secondary" to="/chat?new=1">
            <Plus size={16} />
            新建对话
          </Link>
        }
      />
      <Gate>
        <div className="chat-layout">
          <Panel className="chat-sidebar">
            <SectionTitle title="对话历史" />
            {state.threads?.length ? (
              state.threads
                .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                .map((t) => (
                  <Link
                    key={t.id}
                    to={'/chat?thread=' + t.id}
                    className={'chat-history ' + (id === t.id ? 'chosen' : '')}
                  >
                    <MessageCircle size={15} />
                    <span>{t.title}</span>
                  </Link>
                ))
            ) : (
              <p className="muted">新对话会出现在这里。</p>
            )}
            <Link to="/schedules?view=history" className="plain-link">
              <CalendarClock size={15} />
              日程运行记录
            </Link>
          </Panel>
          <Panel className="chat-panel">
            {thread &&
              !state.runs.some((r) => r.thread === id) &&
              !state.strategies.some((s) => s.thread === id) && (
                <div className="thread-tools">
                  <button
                    className="plain-link"
                    onClick={async () => {
                      if (confirm('确认删除整个对话？') && (await perform('threads/delete', { id })))
                        navigate('/chat');
                    }}
                  >
                    删除对话
                  </button>
                </div>
              )}
            {(article || code || context) && (
              <div className="context-strip">
                <FileText size={15} />
                {source?.title ||
                  asset?.name ||
                  (context === 'portfolio'
                    ? (params.get('valuation')||state.preferences.valuation||state.defaultValuation||'public') === 'public'
                      ? '投资组合 · 公开报价'
                      : '投资组合 · 教学快照'
                    : context === 'new-strategy'
                      ? '新策略'
                      : '研究上下文')}
              </div>
            )}
            {!thread && !pending ? (
              <div className="chat-welcome">
                <div className="chat-mark">
                  <Sparkles size={24} />
                </div>
                <h2>你想研究什么？</h2>
                <p className="muted">从一篇新闻、一个标的或你的模拟组合开始。</p>
                <Tabs
                  items={Object.keys(promptGroups)}
                  value={category}
                  onChange={setCategory}
                  label="快捷问题"
                />
                <div className="prompt-list">
                  {promptGroups[category].map((q) => (
                    <button type="button" key={q} onClick={() => setInput(q)}>
                      {q}
                      <ArrowUpRight size={14} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="messages">
                {thread?.messages.map((m) => (
                  <div className="exchange" key={m.id}>
                    <div className="question">{m.question}</div>{m.context==='portfolio'&&<small className="muted">{m.valuation==='public'?'公开报价估值':'教学快照估值'} · {timestamp(m.createdAt)}</small>}
                    <div className="answer-label">
                      <Sparkles size={15} />
                      {m.mode}
                    </div>
                     {m.modelIssue&&<p className="muted">Agnes 暂不可用 · {m.modelIssue}，已使用资料检索。</p>}<AnswerText answer={m.answer} />
                    {m.citations?.length > 0 && (
                      <div className="citations">
                        <b>资料出处</b>
                        {m.citations.map((c) => (
                          <Link key={c.url} to={c.url} className="chip">
                            {c.label}
                            <ArrowUpRight size={12} />
                          </Link>
                        ))}
                      </div>
                    )}
                    <button
                      className="button secondary compact"
                      onClick={() =>
                        setDraft(draftFrom(m,id,catalog?.assets||[]))
                      }
                    >
                      <Bookmark size={15} />
                      保存为策略
                    </button>
                    <div className="actions">
                      <button
                        className="plain-link"
                        onClick={() =>
                          navigator.clipboard
                            .writeText(m.answer)
                            .then(() => notify('回答已复制'))
                            .catch(() => notify('请选中文字复制', 'error'))
                        }
                      >
                        复制回答
                      </button>
                      <a
                        className="plain-link"
                        href={
                          'data:text/plain;charset=utf-8,' +
                          encodeURIComponent(
                            [
                              m.question,
                              m.answer,
                              ...(m.citations || []).map(
                                (c) => c.label + ' ' + new URL(c.url, location.origin).href,
                              ),
                            ].join('\n\n'),
                          )
                        }
                        download="research.txt"
                      >
                        导出研究记录
                      </a>
                    </div>
                  </div>
                ))}
                {pending && (
                  <div className="exchange">
                    <div className="question">{pending}</div>
                    <div className="answer-label">
                      <Sparkles className="pulse" size={16} />
                      正在检索资料并生成回答
                    </div>
                  </div>
                )}
                <div className="chat-end" />
              </div>
            )}
            <form className="composer" onSubmit={send}>
              <textarea
                rows="2"
                aria-label="研究问题"
                value={input}
                placeholder={
                  context === 'portfolio' ? '询问组合成本、盈亏或持仓集中度' : '输入关于新闻、标的或组合的问题'
                }
                maxLength={1500}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    e.currentTarget.form.requestSubmit();
                  }
                }}
              />
              <div>
                <span>
                  <Sparkles size={14} />
                  <ModelStatus/>
                </span>
                <button className="button primary" disabled={!input.trim() || !!pending}>
                  <Send size={16} />
                  发送
                </button>
              </div>
            </form>
          </Panel>
        </div>
      </Gate>
      {draft && (
        <StrategyModal draft={draft} onClose={() => setDraft(null)} after={() => navigate('/strategies')} />
      )}
    </>
  );
}

function AnswerText({ answer }) {
  const parts = answer.split(/\n{2,}/).filter(Boolean);
  return (
    <div className="answer-text">
      {parts.map((part, index) => (
        <p key={index}>
          {part
            .replace(/^#{1,6}\s+/gm, '')
            .split(/(\*\*[^*]+\*\*)/g)
            .map((segment, i) =>
              segment.startsWith('**') && segment.endsWith('**') ? (
                <strong key={i}>{segment.slice(2, -2)}</strong>
              ) : (
                segment
              ),
            )}
        </p>
      ))}
    </div>
  );
}

function StrategyModal({ draft, onClose, after }) {
  const { catalog, perform } = useAtlas();
  const [form, setForm] = useState({
    code: 'NVDA',
    title: '',
    op: '>=',
    threshold: 125,
    source: 'sample',
    ...draft,
  });
  const field = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  return (
    <Modal title={form.id ? '编辑观察策略' : '保存为策略'} onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await perform('strategy', form)) {
            onClose();
            after?.();
          }
        }}
      >
        <label>
          策略名称
          <input
            required
            maxLength={55}
            value={form.title}
            onChange={(e) => field('title', e.target.value)}
            placeholder="例如：芯片行情观察"
          />
        </label>
        <label>
          观察标的
          <select required value={form.code} onChange={(e) => field('code', e.target.value)}><option value="" disabled>请选择标的</option>
            {catalog?.assets.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} · {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          价格来源
          <select value={form.source} onChange={(e) => field('source', e.target.value)}>
            <option value="sample">教学快照</option>
            <option value="public">公开行情</option>
          </select>
        </label>
        <div className="form-pair">
          <label>
            比较条件
            <select required value={form.op} onChange={(e) => field('op', e.target.value)}><option value="" disabled>请选择条件</option><option value="=">等于</option>
              <option value=">=">大于等于</option>
              <option value="<=">小于等于</option>
              <option value=">">大于</option>
              <option value="<">小于</option>
            </select>
          </label>
          <label>
            价格阈值
            <input
              required
              value={form.threshold}
              type="number"
              step="any"
              min="0.00001"
              onChange={(e) => field('threshold', e.target.value)}
            />
          </label>
        </div>
        <p className="muted">公开行情可能延迟。没有符合时效的报价时，运行记录会显示“报价不可用”。</p>
        <button className="button primary" type="submit">
          保存策略
        </button>
      </form>
    </Modal>
  );
}
const strategyStatus = { draft: '草稿', active: '监控中', paused: '已暂停', closed: '已关闭' };
export function Strategies() {
  const { state, perform } = useAtlas();
  const [tab, setTab] = useState('全部'),
    [edit, setEdit] = useState(null),
    [search, setSearch] = useState('');
  const list = state.strategies || [];
  const shown = list.filter(
    (s) =>
      (tab === '全部' || strategyStatus[s.status] === tab) &&
      s.title.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <Header
        eyebrow="探索"
        title="策略中心"
        description="从研究对话中提取观察条件，并跟踪每次运行结果。"
        action={
          state.signedIn && (
            <button className="button primary" onClick={() => setEdit({})}>
              <Plus size={16} />
              新建策略
            </button>
          )
        }
      />
      <Gate>
        <div className="summary-grid">
          {[
            ['观察名额', list.filter((x) => x.status !== 'closed').length + ' / 3'],
            ['监控中', list.filter((x) => x.status === 'active').length],
            ['历史运行', state.runs.length],
            ['教学快照', '$' + state.demoPrice],
          ].map(([k, v]) => (
            <Panel key={k}>
              <small>{k}</small>
              <strong>{v}</strong>
            </Panel>
          ))}
        </div>
        <Panel className="data-panel">
          <div className="section-title">
            <h2>已保存策略</h2>
            <Link className="plain-link" to="/schedules?view=history">
              <History size={16} />
              运行历史
            </Link>
          </div>
          <div className="filterbar">
            <Tabs items={['全部', '草稿', '监控中', '已暂停', '已关闭']} value={tab} onChange={setTab} />
            <input placeholder="搜索策略名称" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {shown.length ? (
            shown.map((s) => (
              <div className="work-row" key={s.id}>
                <div className="work-icon">
                  <Bookmark size={20} />
                </div>
                <div className="work-info">
                  <div>
                    <strong>{s.title}</strong>{' '}
                    <span className={'pill ' + s.status}>{strategyStatus[s.status]}</span>
                  </div>
                  <p>
                    {s.code} {s.source === 'public' ? '公开报价' : '教学价格'} {s.op} {s.threshold} ·{' '}
                    {date(s.date)} {s.thread && <Link to={'/chat?thread=' + s.thread}> · 原始对话</Link>}
                  </p>
                  <HitRate id={s.id} />
{s.status==='active'&&<p><Link to="/schedules">{(()=>{const task=state.schedules.filter(t=>t.strategy===s.id&&t.status==='active').sort((a,b)=>a.next.localeCompare(b.next))[0]; return task?'下次执行 · '+timestamp(task.next):'尚未安排自动运行 · 设置日程'})()}</Link></p>}
                </div>
                <div className="actions">
                  {s.status !== 'closed' && (
                    <>
                      <button
                        className="button secondary compact"
                        onClick={() => setEdit(s)}
                        aria-label={'编辑 ' + s.title}
                      >
                        <Pencil size={14} />
                      </button>
                      {s.status === 'active' ? (
                        <>
                          <Link className="button secondary compact" to={'/schedules?strategy=' + s.id}>
                            <CalendarClock size={14} />
                            加入日程
                          </Link>
                          <button
                            className="button secondary compact"
                            onClick={() =>
                              perform('strategy', { action: 'status', id: s.id, status: 'paused' })
                            }
                          >
                            <Pause size={14} />
                            暂停
                          </button>
                        </>
                      ) : (
                        <button
                          className="button primary compact"
                          onClick={() => perform('strategy', { action: 'status', id: s.id, status: 'active' })}
                        >
                          <Play size={14} />
                          {s.status === 'paused' ? '恢复' : '启动监控'}
                        </button>
                      )}
                      <button
                        className="button secondary compact"
                        onClick={() => perform('strategy', { action: 'status', id: s.id, status: 'closed' })}
                      >
                        <CircleStop size={14} />
                        结束
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <Empty title="还没有符合条件的策略" icon={Bookmark}>
              <Link className="button secondary" to="/chat?context=new-strategy">
                前往研究助手
              </Link>
            </Empty>
          )}
        </Panel>
      </Gate>
      {edit && <StrategyModal draft={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
const taskStatus = { active: '运行中', paused: '已暂停', done: '已完成', missed: '已错过' };
function HitRate({ id }) {
  const { state } = useAtlas();
  const runs = state.runs.filter((r) => r.strategy === id && r.hit !== null);
  const hits = runs.filter((r) => r.hit).length;
  return (
    <small>
      条件命中率　
      {runs.length ? num((100 * hits) / runs.length, 1) + '%　' + hits + ' / ' + runs.length : '尚未运行'}
    </small>
  );
}
const gains = { once: '一次', hourly: '每小时', daily: '每天', weekly: '每周' };
function localInput(value) {
  const dt = new Date(value);
  return new Date(+dt - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function Schedules({ params }) {
  const { state, perform, refresh, notify } = useAtlas();
  const [view, setView] = useState(params.get('view') === 'history' ? '运行历史' : '计划任务');
  const [filter, setFilter] = useState('全部'),
    [search, setSearch] = useState(''),
    [edit, setEdit] = useState(null),
    [busy, setBusy] = useState(null);
  useEffect(() => {
    if (state.signedIn && params.get('strategy')) setEdit({ strategy: params.get('strategy') });
  }, [params.get('strategy'), state.signedIn]);
  const active = state.strategies?.filter((s) => s.status === 'active') || [];
  const [sort, sortBy] = useState('next');
  const tasks =
    state.schedules
      ?.filter(
        (t) =>
          (filter === '全部' || taskStatus[t.status] === filter) &&
          (t.title + ' ' + (state.strategies.find((s) => s.id === t.strategy)?.title || ''))
            .toLowerCase()
            .includes(search.toLowerCase()),
      )
      .toSorted((a, b) =>
        sort === 'name'
          ? a.title.localeCompare(b.title, 'zh-CN')
          : (sort === 'next' ? 1 : -1) * a.next.localeCompare(b.next),
      ) || [];
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  async function run(task) {
    setBusy(task.id);
    try {
      const result = await request('schedule/run', { id: task.id });
      await refresh();
      notify(
        result.event
          ? '已生成事件提醒'
          : result.hit === null
            ? '报价不可用'
            : result.hit
              ? '条件已达到'
              : '条件未达到',
      );
      setView('运行历史');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <Header
        eyebrow="工作台"
        title="自动化日程"
        description={'当前显示时区 ' + zone + '。任务在访问页面时检查，离开期间到期的任务将在下次访问时补检一次。'}
        action={
          state.signedIn && (
            <button
              className="button primary"
              onClick={() => (active.length ? setEdit({}) : notify('请先在策略中心启动至少一项策略', 'error'))}
            >
              <Plus size={16} />
              新建任务
            </button>
          )
        }
      />
      <Gate>
        <Panel className="data-panel">
          <div className="section-title">
            <Tabs items={['计划任务', '运行历史']} value={view} onChange={setView} />
            <Link className="plain-link" to="/strategies">
              策略中心 <ChevronRight size={15} />
            </Link>
          </div>
          {view === '计划任务' ? (
            <>
              <div className="filterbar">
                <Tabs
                  items={['全部', '运行中', '已暂停', '已完成', '已错过']}
                  value={filter}
                  onChange={setFilter}
                />
                <select aria-label="日程排序" value={sort} onChange={(e) => sortBy(e.target.value)}>
                  <option value="next">即将执行优先</option>
                  <option value="desc">较晚执行优先</option>
                  <option value="name">按任务名</option>
                </select>
                <input placeholder="搜索任务" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              {tasks.length ? (
                tasks.map((t) => (
                  <div className="work-row" key={t.id}>
                    <div className="work-icon">
                      <CalendarClock size={19} />
                    </div>
                    <div className="work-info">
                      <div>
                        <strong>{t.title}</strong>{' '}
                        <span className={'pill ' + t.status}>{taskStatus[t.status]}</span>
                      </div>
                      <p>
                        {gains[t.frequency]} · {timestamp(t.next)} ·{' '}
                        {t.event ? '财经日历' : state.strategies.find((s) => s.id === t.strategy)?.title}
                      </p>
                    </div>
                    <div className="actions">
                      {t.status === 'active' ? (
                        <>
                          <button
                            className="button primary compact"
                            disabled={busy === t.id}
                            onClick={() => run(t)}
                          >
                            <Play size={14} />
                            立即运行
                          </button>
                          <button
                            className="button secondary compact"
                            onClick={() =>
                              perform('schedule', { id: t.id, action: 'status', status: 'paused' })
                            }
                          >
                            暂停
                          </button>
                        </>
                      ) : (
                        <button
                          className="button secondary compact"
                          onClick={() => perform('schedule', { id: t.id, action: 'status', status: 'active' })}
                        >
                          恢复
                        </button>
                      )}
                      {!t.event && (
                        <button
                          className="icon-button"
                          onClick={() => setEdit(t)}
                          aria-label={'编辑 ' + t.title}
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      <button
                        className="icon-button"
                        onClick={() => perform('schedule', { id: t.id, action: 'delete' })}
                        aria-label={'移除 ' + t.title}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <Empty title="暂无计划任务" icon={CalendarClock}>
                  <p>保存并启动一项观察策略后，可以把它加入日程。</p>
                </Empty>
              )}
            </>
          ) : state.runs.length ? (
            state.runs.map((r) => (
              <div key={r.id} className="work-row">
                <div className="work-icon">{r.hit ? <Check size={18} /> : <Clock3 size={18} />}</div>
                <div className="work-info">
                  <div>
                    <strong>{r.title}</strong>{' '}
                    {!r.event && (
                      <Status status={r.hit === null ? 'error' : r.source === 'public' ? 'online' : 'sample'} />
                    )}
                  </div>
                  <p>
                    {r.event
                      ? '财经日历'
                      : r.code + ' · ' + (r.value ?? '—') + '（' + r.op + ' ' + r.threshold + '）'}{' '}
                    · {timestamp(r.time)} · {r.trigger}
                  </p>
                </div>
                <Link className="button secondary compact" to={'/chat?thread=' + r.thread}>
                  打开对话 <ArrowRight size={15} />
                </Link>
              </div>
            ))
          ) : (
            <Empty icon={History} title="暂无运行记录" />
          )}
        </Panel>
        <Panel className="data-panel">
          <SectionTitle title="切换 NVDA 教学价格" />
          <p className="muted">调整快照后，可立即运行关联策略，对比命中结果。</p>
          <Tabs
            items={[
              [124, '124 美元'],
              [125, '125 美元'],
            ]}
            value={state.demoPrice}
            onChange={(price) => perform('demo-price', { price })}
          />
        </Panel>
      </Gate>
      {edit && (
        <ScheduleModal
          draft={edit}
          active={active}
          onClose={() => setEdit(null)}
          after={() => setView('计划任务')}
        />
      )}
    </>
  );
}
function ScheduleModal({ draft, active, onClose, after }) {
  const { perform } = useAtlas();
  const [form, setForm] = useState({
    title: '',
    frequency: 'once',
    strategy: active[0]?.id,
    ...draft,
    next: localInput(draft.next && Date.parse(draft.next) > Date.now() ? draft.next : Date.now() + 300000),
  });
  return (
    <Modal title={draft.id ? '编辑日程任务' : '新建日程任务'} onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await perform('schedule', { ...form, next: new Date(form.next).toISOString() })) {
            onClose();
            after();
          }
        }}
      >
        <label>
          任务名称
          <input
            required
            value={form.title}
            placeholder="例如：收盘后复核"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        <label>
          关联策略
          <select
            required
            value={form.strategy || ''}
            onChange={(e) => setForm({ ...form, strategy: e.target.value })}
          >
            <option value="" disabled>
              选择监控中的策略
            </option>
            {active.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <div className="form-pair">
          <label>
            下次运行
            <input
              required
              type="datetime-local"
              value={form.next}
              onChange={(e) => setForm({ ...form, next: e.target.value })}
            />
          </label>
          <label>
            重复
            <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
              {Object.entries(gains).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit" className="button primary">
          保存任务
        </button>
      </form>
    </Modal>
  );
}
function ImportPositions({ close }) {
  const { perform, notify } = useAtlas();
  const [text, input] = useState('');
  const rows = text
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((x) => x.split(/[,，\t]/).map((v) => v.trim().replace(/^"|"$/g, '')));
  if (/^(code|symbol|代码|股票代码)$/i.test(rows[0]?.[0])) rows.shift();
  return (
    <Modal title="从 CSV 追加持仓" onClose={close}>
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!rows.length || rows.some((r) => r.length !== 3)) return notify('每行需要三列', 'error');
          if (
            await perform('position/import', {
              rows: rows.map(([code, qty, cost]) => ({ code: code.toUpperCase(), qty, cost })),
            })
          )
            close();
        }}
      >
        <p className="muted">
          三列依次为美元股票代码、数量、每股成本。每次最多 100 条，已有持仓会保留。文件在本机处理。
        </p>
        <input
          type="file"
          accept=".csv,.txt"
          aria-label="选择持仓文件"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 40000) return notify('文件过大', 'error');
            input(await file.text());
          }}
        />
        <textarea
          aria-label="持仓 CSV"
          rows="6"
          placeholder={'code,qty,cost\nNVDA,10,100\nAAPL,5,150'}
          value={text}
          onChange={(e) => input(e.target.value)}
        />
        <button className="button primary" disabled={!rows.length}>
          追加 {rows.length} 条持仓
        </button>
      </form>
    </Modal>
  );
}
export function Portfolio() {
  const { state, perform, catalog, markets, feed,navigate,notify } = useAtlas();
  const [edit, setEdit] = useState(null),
    [range, setRange] = useState('30'),
    [showImport, open] = useState(false);
  const mode=new URLSearchParams(location.search).get('mode')||state.preferences.valuation||state.defaultValuation||'public'
 async function change(next) {
  if (await perform('preferences',{valuation:next},false)){if(location.search) navigate('/portfolio',{keepScroll:true});return true} notify('估值偏好未保存，请重试','error');return false
 }
  const holdings = state.portfolio?.positions || [];
  const publicMode = mode === 'public';
  const { value: quotes, error } = useResource(
    publicMode && holdings.length ? 'market?all=1&t=' + (markets[0]?.fetchedAt || '') : null,
  );
  const lookup = (code) =>
    publicMode ? quotes?.find((a) => a.code === code) : sampleQuote(sampleAssets.find((a) => a.code === code));
  const live = holdings.every((x) => lookup(x.code) && (!publicMode || lookup(x.code).status !== 'sample'));
  const positions = holdings.map((x) => {
    const q = lookup(x.code),
      price = live ? q?.price : null,
      value = live ? Math.round(x.qty * price * 100) / 100 : null;
    return { ...x, q, price, value, pnl: live ? value - x.basis : null };
  });
  const value = live ? positions.reduce((s, x) => s + x.value, 0) : null,
    basis = state.portfolio?.basis || 0;
  const p = {
    value,
    basis,
    pnl: live ? value - basis : null,
    returnPct: live && basis ? (value / basis - 1) * 100 : null,
  };
  positions.forEach((x) => (x.weight = value ? (x.value * 100) / value : null));
  const reference = lookup('SPX');
  const series = positions.map((x) => ({
    qty: x.qty,
    map: new Map(x.q?.points.map((d) => [d.date.slice(0, 10), d.close]) || []),
  }));
  const base =
    live && positions.length && reference && (!publicMode || reference.status !== 'sample')
      ? reference.points
          .filter((d) => series.every((x) => x.map.has(d.date.slice(0, 10))))
          .filter((d,_,rows)=>Date.parse(d.date)>=Date.parse(rows.at(-1).date)-Number(range)*86400000)
      : [];
  const totals = base.map((d) => series.reduce((s, x) => s + x.qty * x.map.get(d.date.slice(0, 10)), 0));
  const simulated = base.map((r, i) => ({
    date: r.date,
    close: (totals[i] / totals[0] - 1) * 100,
    benchmark: (r.close / base[0].close - 1) * 100,
  }));
  const csv = ['code,qty,cost', ...positions.map((x) => [x.code, x.qty, x.cost].join(','))].join('\r\n');
  const status = positions.some((x) => x.q?.status === 'cached') ? 'cached' : publicMode ? 'online' : 'sample';
  const stories = feed.filter((a) => a.assets.some((c) => positions.some((x) => x.code === c))).slice(0, 5);
  return (
    <>
      <Header
        eyebrow="探索"
        title="投资组合"
        description="美元持仓估值、资产配置与基准对比。"
        action={
          state.signedIn && (
            <div className="actions">
              <Link className="button secondary" to={'/chat?context=portfolio&valuation=' + mode}>
                <Sparkles size={16} />
                分析组合
              </Link>
              <button className="button primary" onClick={() => setEdit({})}>
                <Plus size={16} />
                添加持仓
              </button>
            </div>
          )
        }
      />
      <Gate>
        <div className="filterbar">
          <Tabs
            items={[
              ['public', '公开报价'],
              ['sample', '教学快照'],
            ]}
            value={mode}
            onChange={change}
          />
          <button className="button secondary" onClick={() => open(true)}>
            导入 CSV
          </button>
          {!!positions.length && (
            <a
              className="button secondary"
              download="portfolio.csv"
              href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
            >
              导出持仓
            </a>
          )}
        </div>
        {!live && (
          <p className="muted">
            {quotes || error ? '部分标的暂无公开行情，估值已暂停，可切换教学快照。' : '正在加载公开报价…'}
          </p>
        )}
        <div className="summary-grid">
          {[
            ['持仓市值', dollars(p?.value)],
            ['合计成本', dollars(p?.basis)],
            ['浮动盈亏', dollars(p?.pnl)],
            ['持仓收益率', pct(p?.returnPct)],
          ].map(([label, value]) => (
            <Panel key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </Panel>
          ))}
        </div>
         {!!positions.length&&live&&value>0&&<Allocation rows={positions} value={value}/>}
        <Panel className="data-panel">
          <SectionTitle
            title="持仓明细" 
            action={<Status status={positions.length && live ? status : null} />}
          />
          {positions.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    {['标的', '数量', '平均成本', '估值价格', '市值', '盈亏', '权重', '操作'].map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {positions.map((x) => (
                    <tr key={x.id}>
                      <td>
                        <Link to={'/asset/' + x.code}>
                          {x.code} · {x.name}
                        </Link>
                        {live && (
                          <small className="row-source">
                            {x.q.source} · {date(x.q.asOf || x.q.fetchedAt)}
                          </small>
                        )}
                      </td>
                      <td>{num(x.qty, Number.isInteger(x.qty) ? 0 : 3)}</td>
                      <td>{dollars(x.cost)}</td>
                      <td>{dollars(x.price)}</td>
                      <td>{dollars(x.value)}</td>
                      <td className={x.pnl >= 0 ? 'positive' : 'negative'}>{dollars(x.pnl)}</td>
                      <td>{num(x.weight, 1)}%</td>
                      <td>
                        <button
                          className="icon-button"
                          aria-label={'编辑 ' + x.code + ' 持仓'}
                          onClick={() => setEdit(x)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={'删除 ' + x.code + ' 持仓'}
                          onClick={() => perform('position', { action: 'delete', id: x.id })}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="添加第一笔模拟持仓">
              <button
                className="button secondary"
                onClick={() => {
                  change('sample');
                  setEdit({ code: 'NVDA', qty: 10, cost: 100 });
                }}
              >
                使用 NVDA 课堂案例
              </button>
<button className="button primary" onClick={async()=>{await perform('position/demo',{})}}>载入四股示例组合</button>
            </Empty>
          )}
        </Panel>
        {!!positions.length && live && (
          <div className="asset-layout">
            <Panel className="data-panel">
              <SectionTitle
                title={publicMode ? '历史表现 · 公开报价' : '持仓回测 · 教学数据'}
                action={
                  <Tabs
                    items={[
                      [7, '1周'],
                      [30, '1月'],
                      [90, '3月'],
                    ]}
                    value={Number(range)}
                    onChange={setRange}
                  />
                }
              />
              <p className="muted">
                按当前数量回推与标普 500 的共同交易日收盘表现，不含分红、手续费与历史调仓。
              </p>
              {base.length>1?<><small className="muted">{base[0].date.slice(0,10)} – {base.at(-1).date.slice(0,10)} · 组合 {pct(simulated.at(-1).close)} · 标普 {pct(simulated.at(-1).benchmark)}</small><HistoryChart points={simulated} second="benchmark" percent /></>:<Empty title="暂无足够共同交易日" />}
            </Panel>
            <Panel className="data-panel">
              <SectionTitle title="浮动盈亏贡献" />
              {positions.map((x) => (
                <div className="allocation" key={x.id}>
                  <span>{x.code}</span>
                  <div>
                    <i style={{width: Math.abs(x.pnl)*100/Math.max(1,...positions.map(y=>Math.abs(y.pnl))) + '%',background:x.pnl>=0?'var(--good)':'var(--bad)'}} />
                  </div>
                  <b className={x.pnl>=0?'positive':'negative'}>{dollars(x.pnl)}</b>
                </div>
              ))}
            </Panel>
          </div>
        )}
        {!!stories.length && (
          <Panel className="data-panel">
            <SectionTitle title="持仓资讯" />
            {stories.map((a) => (
              <Link className="work-row" key={a.id} to={'/article/' + a.id}>
                <span>{a.title}</span>
                <small>
                  {a.source} · {date(a.publishedAt)}
                </small>
              </Link>
            ))}
          </Panel>
        )}
      </Gate>
      {showImport && <ImportPositions close={() => open(false)} />}
      {edit && <PositionModal draft={edit} assets={catalog?.assets || []} onClose={() => setEdit(null)} />}
    </>
  );
}
function PositionModal({ draft, assets, onClose }) {
  const { perform } = useAtlas();
  const [form, setForm] = useState({ code: 'NVDA', qty: '', cost: '', ...draft });
  return (
    <Modal title={draft.id ? '编辑模拟持仓' : '添加模拟持仓'} onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await perform('position', form)) onClose();
        }}
      >
        <label>
          股票
          <select value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}>
            {assets
              .filter((x) => x.type === '股票')
              .map((a) => (
                <option value={a.code} key={a.code}>
                  {a.code} · {a.name}
                </option>
              ))}
          </select>
        </label>
        <div className="form-pair">
          <label>
            数量
            <input
              required
              min="0.000001"
              step="any"
              type="number"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
            />
          </label>
          <label>
            平均成本（美元）
            <input
              required
              min="0.01"
              step="any"
              type="number"
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
            />
          </label>
        </div>
        <button type="submit" className="button primary">
          保存持仓
        </button>
      </form>
    </Modal>
  );
}

function Allocation({rows,value}){
 const groups=new Map()
 for (const x of rows){
 const group=groups.get(x.code)||{code:x.code,value:0,pnl:0}
 group.value+=x.value;group.pnl+=x.pnl;groups.set(x.code,group)
 }
 const items=[...groups.values()].sort((a,b)=>b.value-a.value)
 const palette=['#19b596','#618ef7','#deac55','#9b8fe6','#44b2ca','#ee8d76','#7496b9','#ba72ac','#8fb36b','#ce8952']
 let cursor=0
 const segments=items.map((x,i)=>{const start=cursor;cursor+=x.value*100/value;return palette[i]+' '+start+'% '+cursor+'%'}).join(',')
 const [focus,setFocus]=useState('')
 const current=groups.get(focus)||items[0]
 return <Panel className="data-panel"><SectionTitle title="持仓分布" action={<small>按市值合并相同标的 · {items.length} 只</small>}/>
 <div className="portfolio-mix"><div className="ring" style={{background:'conic-gradient('+segments+')'}}><div><small>{current.code}</small><strong>{num(current.value*100/value,1)}%</strong></div></div>
 <div className="weight-list">{items.map((x,i)=><Link key={x.code} to={'/asset/'+x.code} onMouseEnter={()=>setFocus(x.code)} onFocus={()=>setFocus(x.code)}><i style={{background:palette[i]}}/>{x.code}<strong>{num(x.value*100/value,1)}%</strong><span>{dollars(x.value)}</span><span className={x.pnl>=0?'positive':'negative'}>{dollars(x.pnl)}</span></Link>)}</div>
 <div className="focus-info"><small>最大单股权重</small><strong>{items[0].code} · {num(items[0].value*100/value,1)}%</strong><small>前三大持仓合计 {num(items.slice(0,3).reduce((n,x)=>n+x.value,0)*100/value,1)}%</small><small>明细列出权重、市值和浮动盈亏</small></div></div></Panel>
}
