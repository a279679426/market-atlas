import React, { createContext, useContext, useEffect, useId, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  LoaderCircle,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
export const Atlas = createContext(null);
export const useAtlas = () => useContext(Atlas);
// A random per-browser handle keeps guest records separate without a login or URL token.
const browserKey=(()=>{
 const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
 try{
  let id=localStorage.getItem('atlas.visitor')
  if(!/^[0-9a-f]{64}$/.test(id||'')){id=generate();localStorage.setItem('atlas.visitor',id)}
  return id
 }catch{return generate()}
})()
export async function request(path,body){
 const headers={'X-Atlas-Visitor':browserKey}
 if(body!==undefined)headers['Content-Type']='application/json'
 const response=await fetch('/api/'+path,{headers,method:body===undefined?'GET':'POST',body:body===undefined?undefined:JSON.stringify(body)})
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || '加载失败');
  return result;
}
export function useResource(path) {
  const [result, setResult] = useState({ value: null, error: '', key: null });
  useEffect(() => {
    if (!path) return;
    let alive = true;
    const load=()=>request(path)
      .then((value) => {
        if (alive) setResult({ value, error: '', key: path });
      })
      .catch((error) => {
        if (alive) setResult({ value: null, error: error.message, key: path });
      });
    load();
const timer=/^(market[?]|quote[/])/.test(path)?setInterval(()=>{if(!document.hidden)load()},90000):null
    return () => {
clearInterval(timer);
      alive = false;
    };
  }, [path]);
  return result.key === path ? result : { value: null, error: '' };
}
export const num = (n, d = 2) =>
  n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const dollars = (n) => (n == null ? '—' : '$' + num(n));
export const pct = (n) => (n == null ? '—' : (n >= 0 ? '+' : '') + num(n) + '%');
export const date = (value, full = false) =>
  value
    ? new Intl.DateTimeFormat('zh-CN', {
        month: 'short',
        day: 'numeric',
        ...(full ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}),
      }).format(new Date(value))
    : '—';
export const timestamp = (value) => (value ? new Date(value).toLocaleString('zh-CN', { hour12: false }) : '—');
export const imageFor = (image) => '/images/' + (image || 'markets') + '.jpg';
export function Link({ to, children, onClick, ...props }) {
  const { navigate } = useAtlas();
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
export function Status({ status }) {
  const labels = { online: '公开数据', sample: '教学样例', cached: '缓存', error: '暂不可用' };
  return status ? <span className={'status status-' + status}>{labels[status] ?? status}</span> : null;
}
export function PriceChange({ value }) {
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return value == null ? (
    <span>—</span>
  ) : (
    <span className={value >= 0 ? 'positive change' : 'negative change'}>
      <Icon size={14} />
      {pct(value)}
    </span>
  );
}
export function Panel({ children, className = '' }) {
  return <section className={'panel ' + className}>{children}</section>;
}
export function Header({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function SectionTitle({ title, action, to }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {to ? (
        <Link to={to} className="plain-link">
          {action ?? '查看全部'} <ChevronRight size={15} />
        </Link>
      ) : (
        action
      )}
    </div>
  );
}
export function Empty({ title = '暂无记录', children, icon: Icon }) {
  return (
    <div className="empty">
      {Icon && <Icon size={27} />}
      <strong>{title}</strong>
      {children && <div>{children}</div>}
    </div>
  );
}
export function Loading({ label = '加载中' }) {
  return (
    <div className="empty loading">
      <LoaderCircle className="spin" size={22} />
      {label}
    </div>
  );
}
export function ErrorState({ error }) {
  return (
    <div className="empty">
      <CircleAlert size={24} />
      {error || '暂时无法加载'}
    </div>
  );
}
export function Modal({ title, children, onClose, wide = false }) {
  useEffect(() => {
    const el = document.activeElement;
    const key = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', key);
    const timer = setTimeout(
      () =>
        (
          document.querySelector('[role=dialog] input, [role=dialog] textarea, [role=dialog] select') ||
          document.querySelector('[role=dialog] button')
        )?.focus(),
      30,
    );
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', key);
      el?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={'modal ' + (wide ? 'wide' : '')}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return;
          const nodes = [
            ...event.currentTarget.querySelectorAll(
              'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]',
            ),
          ];
          if (!nodes.length) return;
          if (event.shiftKey && document.activeElement === nodes[0]) {
            event.preventDefault();
            nodes.at(-1).focus();
          } else if (!event.shiftKey && document.activeElement === nodes.at(-1)) {
            event.preventDefault();
            nodes[0].focus();
          }
        }}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" type="button" aria-label="关闭窗口" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function Spark({ points = [], up = true }) {
  const id = useId().replaceAll(':', '');
  const color = up ? 'var(--good)' : 'var(--bad)';
  if (!points.length) return <div className="spark loading-bar" />;
  return (
    <div className="spark" aria-hidden="true">
      <ResponsiveContainer height="100%" width="100%" initialDimension={{ width: 100, height: 29 }}>
        <AreaChart data={points.slice(-28)} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.2} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Area
            type="monotone"
            dataKey="close"
            stroke={color}
            strokeWidth={1.6}
            fill={'url(#' + id + ')'}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function HistoryChart({ points = [], field = 'close', second = null, percent = false, height = 285 }) {
  const id = useId().replaceAll(':', '');
  const format = (v) => (percent ? num(v, 1) + '%' : num(v, v < 5 ? 4 : 2));
  if (points.length < 2) return <Empty title="该区间暂无足够数据" />;
  const Chart = second ? LineChart : AreaChart;
  return (
    <div className="history-chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={1} initialDimension={{ width: 500, height }}>
        <Chart data={points} margin={{ top: 15, right: 18, left: 5, bottom: 10 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--brand)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis
            dataKey="date"
            minTickGap={36}
            tickLine={false}
            axisLine={false}
            tickFormatter={(x) => date(x)}
            tick={{ fill: 'var(--muted)', fontSize: 11 }}
          />
          <YAxis
            domain={['auto', 'auto']}
            width={63}
            tickLine={false}
            axisLine={false}
            tickFormatter={format}
            tick={{ fill: 'var(--muted)', fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 10 }}
            labelFormatter={(x) => date(x)}
            formatter={(v, key) => [format(v), key]}
          />
          {second ? (
            <>
              <Line
                dataKey={field}
                name="观察对象"
                stroke="var(--brand)"
                strokeWidth={2.3}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey={second}
                name="标普基准"
                stroke="var(--accent)"
                strokeWidth={1.8}
                dot={false}
                isAnimationActive={false}
              />
            </>
          ) : (
            <Area
              type="monotone"
              dataKey={field}
              name="收盘"
              stroke="var(--brand)"
              strokeWidth={2.3}
              fill={'url(#' + id + ')'}
              isAnimationActive={false}
            />
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}
export function Tabs({ items, value, onChange, label = '筛选' }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map((item) => {
        const [id, name] = Array.isArray(item) ? item : [item, item];
        return (
          <button
            type="button"
            key={id}
            aria-pressed={value === id}
            className={value === id ? 'active' : ''}
            onClick={() => onChange(id)}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
export function SourceLink({ href, children }) {
  return (
    <a className="plain-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ExternalLink size={13} />
    </a>
  );
}

export function ModelStatus(){
 const {state}=useAtlas()
 if(!state.signedIn)return <small>正在连接研究服务…</small>
 if(!state.model)return <small>访客模式 · 资料检索与计算，未调用 Agnes</small>
 if(state.preferences.aiMode==='local')return <small>仅资料检索 · 已关闭模型</small>
 const status=state.modelStatus
 return <small className={status&&!status.ok?'negative':''}>{!status?'Agnes · 尚未验证连接':status.ok?'Agnes · 上次请求成功':'Agnes 上次失败 · '+status.detail+'，失败时改用检索'}</small>
}
