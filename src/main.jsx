import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarClock,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  Compass,
  Globe2,
  Menu,
  MessageSquare,
  Search,
  Settings2,
  Sparkles,
  Star,
  UserRound,
} from 'lucide-react';
import { Atlas, Empty, Link, Modal, request, Status, Tabs, timestamp, useAtlas } from './ui.jsx';
import { Article, Asset, Market } from './market.jsx';
import { Chat, Portfolio, Schedules, Strategies } from './workspace.jsx';
import { Alpha, Calendar, Discuss, Explore, Settings, Theme, Themes, Watchlist } from './explore.jsx';
import './styles.css';
import './terminal.css';
import { Dashboard, News } from './dashboard.jsx';
import {
  LayoutDashboard,
  ChartCandlestick,
  Newspaper,
  CalendarDays,
  Zap,
  Layers3,
  Workflow,
  ChartPie,
  MessagesSquare,
} from 'lucide-react';

const initState = {
  signedIn: false,
  preferences: { theme: 'dark', interests: [] },
  watchlist: [],
  bookmarks: [],
  strategies: [],
  schedules: [],
  runs: [],
  threads: [],
  missions: [],
  ledger: [],
};
const current = () => location.pathname + location.search;

function App() {
  const [loc, setLoc] = useState(current),
    [state, setState] = useState(initState),
    [catalog, setCatalog] = useState(null),
    [feed, setFeed] = useState([]),
    [markets, setMarkets] = useState([]);
  const [notice, setNotice] = useState(null),
    [search, setSearch] = useState(false),
    [showBell, setShowBell] = useState(false);
  const timer=useRef(null);
  const navigate = useCallback((to, { keepScroll = false } = {}) => {
    if (current() !== to) history.pushState(null, '', to);
    setLoc(to);
    if (!keepScroll) window.scrollTo({ top: 0 });
  }, []);
  const notify = useCallback((message, type = 'success') => {
    setNotice({ message, type });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 3600);
  }, []);
  const refresh = useCallback(async () => {
    const data = await request('state');
    setState({ ...initState, ...data });
    return data;
  }, []);
  const perform = useCallback(
    async (path, body, ack = true) => {
      try {
        const data = await request(path, body);
        setState({ ...initState, ...data });
        if (ack) notify(path === 'logout' ? '已退出账户' : '已保存');
        return data;
      } catch (e) {
        if (ack) notify(e.message, 'error');
        return null;
      }
    },
    [notify],
  );
  const loadBase = useCallback(
    () =>
      Promise.allSettled([request('catalog').then(setCatalog), request('market').then(setMarkets), refresh()]),
    [refresh],
  );
  useEffect(() => {
    loadBase();
    const timer = setInterval(() => {
      if (!document.hidden) loadBase();
    }, 65000);
    const pop = () => setLoc(current());
    const key = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener('popstate', pop);
    document.addEventListener('keydown', key);
    return () => {
      clearInterval(timer);
      window.removeEventListener('popstate', pop);
      document.removeEventListener('keydown', key);
    };
  }, [loadBase]);
  useEffect(() => {
    if (!state.signedIn) return;
    const pulse = setInterval(() => {
      if (document.visibilityState === 'visible') refresh().catch(() => {});
    }, 7000);
    return () => clearInterval(pulse);
  }, [state.signedIn, refresh]);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      document.documentElement.dataset.theme =
        state.preferences.theme === 'dark' || (state.preferences.theme === 'system' && media.matches)
          ? 'dark'
          : 'light';
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [state.preferences.theme]);
  useEffect(() => {
    let alive = true;
    const id = location.pathname.split('/article/')[1] || new URLSearchParams(location.search).get('article');
    const update = () =>
      request('feed?article=' + encodeURIComponent(id || ''))
        .then((rows) => {
          if (alive) setFeed(rows);
        })
        .catch(() => {
          if (alive) notify('资讯加载失败，请检查网络连接', 'error');
        });
    update();
    const pulse = setInterval(() => {
      if (!document.hidden) update();
    }, 65000);
    return () => {
      alive = false;
      clearInterval(pulse);
    };
  }, [
    state.signedIn,
    loc.split('/article/')[1] || new URLSearchParams(loc.split('?')[1]).get('article') || '',
    notify,
  ]);
  const requireLogin=async(fn)=>{
   if(state.signedIn)return fn()
   try{await refresh();return fn()}catch{notify('访客空间连接失败，请刷新页面重试','error')}
  }
  const [path, query] = loc.split('?');
  const params = useMemo(() => new URLSearchParams(query), [query]);
  const key = path.split('/')[2];
  let screen;
  switch (path) {
    case '/':
      screen = <Dashboard />;
      break;
    case '/news':
      screen = <News />;
      break;
    case '/market':
      screen = <Market />;
      break;
    case '/chat':
      screen = <Chat key={loc} params={params} />;
      break;
    case '/explore':
      screen = <Explore />;
      break;
    case '/strategies':
      screen = <Strategies />;
      break;
    case '/schedules':
      screen = <Schedules key={loc} params={params} />;
      break;
    case '/portfolio':
      screen = <Portfolio />;
      break;
    case '/themes':
      screen = <Themes />;
      break;
    case '/alpha':
      screen = <Alpha />;
      break;
    case '/calendar':
      screen = <Calendar />;
      break;
    case '/watchlist':
      screen = <Watchlist />;
      break;
    case '/settings':
      screen = <Settings />;
      break;
    default:
      if (path.startsWith('/article/')) screen = <Article key={key} id={key} />;
      else if (path.startsWith('/asset/')) screen = <Asset key={key} code={key} />;
      else if (path.startsWith('/theme/')) screen = <Theme key={key} id={key} />;
      else if (path.startsWith('/discuss')) screen = <Discuss channel={key} />;
      else
        screen = (
          <Empty title="找不到这个页面">
            <Link to="/">回到信息流</Link>
          </Empty>
        );
  }
  const active = path.startsWith('/article/')
    ? '/news'
    : path.startsWith('/asset/')
      ? '/market'
      : path.startsWith('/theme/')
        ? '/themes'
        : path.startsWith('/discuss')
          ? '/discuss/global'
          : path;
  const unread = state.runs?.filter((r) => !r.seen).length || 0;
  const context = {
    state,
    catalog,
    feed,
    markets,
    navigate,
    notify,
    refresh,
    perform,
    requireLogin,

  };
  return (
    <Atlas.Provider value={context}>
      <a href="#content" className="skip-link">
        跳转到主内容
      </a>
      <Topbar
        active={active}
        openSearch={() => setSearch(true)}
        openBell={() => setShowBell(true)}
        unread={state.preferences.notifications ? unread : 0}
      />
      <div id="content" className="content" tabIndex="-1">
        {screen}
      </div>
      <div className="endnote">行情可能延迟　·　研究内容仅供学习参考　·　Market Atlas</div>
      {search && <SearchModal onClose={() => setSearch(false)} />}
      {showBell && (
        <Modal title="运行通知" onClose={() => setShowBell(false)}>
          <div className="notice-list">
            {state.runs?.length ? (
              state.runs.slice(0, 15).map((r) => (
                <Link
                  key={r.id}
                  to={'/chat?thread=' + r.thread}
                  onClick={() => {
                    perform('runs/seen', {id:r.id}, false);
                    setShowBell(false);
                  }}
                  className="work-row"
                >
                  <div className="work-info">
                    <strong>{r.title}</strong>
                    <p>{timestamp(r.time)}</p>
                  </div>
                  <ArrowUpRight size={16} />
                </Link>
              ))
            ) : (
              <Empty title="暂无运行通知" icon={Bell} />
            )}
          </div>
          {unread > 0 && (
            <button className="button secondary" onClick={() => perform('runs/seen', {})}>
              全部标为已读
            </button>
          )}
        </Modal>
      )}
      {notice && (
        <div className={'toast ' + notice.type} role="status">
          {notice.type === 'success' && <Check size={17} />} {notice.message}
        </div>
      )}
    </Atlas.Provider>
  );
}
const groups = [
  [
    '市场',
    [
      ['/', '市场总览', LayoutDashboard],
      ['/market', '全球行情', ChartCandlestick],
      ['/news', '财经资讯', Newspaper],
      ['/watchlist', '自选与收藏', Star],
      ['/calendar', '财经日历', CalendarDays],
    ],
  ],
  [
    '研究',
    [
      ['/chat', '研究助手', Sparkles],
      ['/alpha', 'Alpha 快讯', Zap],
      ['/themes', '投资主题', Layers3],
      ['/strategies', '策略中心', Workflow],
      ['/portfolio', '投资组合', ChartPie],
    ],
  ],
  [
    '工作台',
    [
      ['/schedules', '计划日程', CalendarClock],
      ['/explore', '探索', Compass],
      ['/discuss/global', '讨论区', MessagesSquare],
      ['/settings', '账户设置', Settings2],
    ],
  ],
];
function Brand() {
  return (
    <Link to="/" className="brand" aria-label="经纬市场首页">
      <svg width="34" height="34" viewBox="0 0 36 36" fill="var(--brand)">
        <path d="M1 30 14 6h7L8 30zm11 0 12-22 4 7-8 15zm12 0 6-11 6 11z" />
      </svg>
      <span>
        经纬市场<small>MARKET ATLAS</small>
      </span>
    </Link>
  );
}
function Clock() {
  const [time, set] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="clock">
      上海　{time.toLocaleTimeString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })}
    </span>
  );
}
function Topbar({ active, openSearch, openBell, unread }) {
  const { state, markets, navigate, perform } = useAtlas();
  const [toggle, setToggle] = useState(false);
  const [compact, collapse] = useState(localStorage.rail === 'compact');
  useEffect(() => {
    document.documentElement.classList.toggle('compact-nav', compact);
    localStorage.rail = compact ? 'compact' : 'full';
  }, [compact]);
  const signed = state.signedIn;
  const menu = groups.flatMap((g) => g[1]);
  const online = markets.some((q) => q.status === 'online');
  const profile = useRef(null);
  useEffect(() => {
    setToggle(false);
    if (profile.current) profile.current.open = false;
  }, [active]);
  useEffect(() => {
    const close = (e) => {
      if (profile.current && !profile.current.contains(e.target)) profile.current.open = false;
    };
    const key = (e) => {
      if (e.key === 'Escape') setToggle(false);
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', key);
    };
  }, []);
  const item = ([to, label, Icon]) => (
    <Link
      key={to}
      to={to}
      title={label}
      aria-label={label}
      onClick={() => setToggle(false)}
      aria-current={active === to ? 'page' : undefined}
      className={active === to ? 'current' : ''}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </Link>
  );
  return (
    <>
      {toggle && <button aria-label="收起菜单" className="shade" onClick={() => setToggle(false)} />}
      <nav className={'rail ' + (toggle ? 'expanded' : '')} aria-label="站点导航">
        <Brand />
        {groups.map(([name, links]) => (
          <section key={name}>
            <small>{name}</small>
            {links.map(item)}
          </section>
        ))}
        <div className="connection">
          <i className={online ? 'dot' : 'dot idle'} />
          {online ? '延迟行情' : markets.length ? '缓存或教学数据' : '正在连接'}
        </div>
      </nav>
      <header className="bar">
        <div className="shell-inner">
          <button
            className="rail-toggle icon-button"
            onClick={() => collapse(!compact)}
            aria-label={compact ? '展开侧栏' : '折叠侧栏'}
          >
            <Menu size={18} />
          </button>
          <Brand />
          <strong>{menu.find((m) => m[0] === active)?.[1]}</strong>
          <button className="lookup" onClick={openSearch} aria-label="搜索资讯和标的">
            <Search size={16} />
            <span>搜索标的、代码或资讯</span>
            <kbd>⌘ K</kbd>
          </button>
          <Clock />
          <button className="icon-button bell" aria-label="运行通知" onClick={openBell}>
            <Bell size={18} />
            {unread > 0 && <i>{unread}</i>}
          </button>
          {signed ? (
            <>
              <details ref={profile} className="profile-menu">
                <summary aria-label="个人中心">
                  <span className="avatar">{state.preferences.name.slice(0, 1)}</span>
                  <ChevronDown size={13} />
                </summary>
                <div className="profile-popup">
                  <strong>{state.preferences.name}</strong>
                  <Link to="/watchlist">
                    <Star size={16} />
                    自选与收藏
                  </Link>
                  <Link to="/settings">
                    <Settings2 size={16} />
                    账户与设置
                  </Link>
<small>{state.guest?'访客 · 当前浏览器专属':'个人空间 · 云端保存'}</small>
                </div>
              </details>
            </>
          ) : (
            <small>连接中…</small>
          )}
        </div>
      </header>
      <nav className="dock">
        {[menu[0], menu[1], menu[5], menu[2]].map(item)}
        <button aria-label="打开导航" aria-expanded={toggle} onClick={() => setToggle(!toggle)}>
          <Menu size={18} />
          更多
        </button>
      </nav>
    </>
  );
}
function SearchModal({ onClose }) {
  const { catalog, feed } = useAtlas();
  const [value, setValue] = useState('');
  const q = value.trim().toLowerCase();
  const assets =
    catalog?.assets
      .filter((a) => !q || (a.name + ' ' + a.code + ' ' + a.sector).toLowerCase().includes(q))
      .slice(0, 5) || [];
  const articles = [...feed]
    .sort(
      (a, b) =>
        Number(b.title.startsWith(q)) - Number(a.title.startsWith(q)) ||
        Number(b.title.includes(q)) - Number(a.title.includes(q)),
    )
    .filter((a) => !q || (a.title + ' ' + a.summary + ' ' + a.assets.join(' ')).toLowerCase().includes(q))
    .slice(0, 6);
  return (
    <Modal title="搜索资讯与标的" onClose={onClose} wide>
      <label className="search-input modal-search">
        <Search size={18} />
        <input
          aria-label="搜索关键词"
          autoFocus
          placeholder="输入芯片、黄金或 NVDA"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <div className="search-results">
        {assets.length > 0 && (
          <>
            <h3>标的</h3>
            {assets.map((a) => (
              <Link key={a.code} className="result" to={'/asset/' + a.code} onClick={onClose}>
                <strong>{a.code}</strong>
                <span>{a.name}</span>
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </>
        )}
        {articles.length > 0 && (
          <>
            <h3>资讯</h3>
            {articles.map((a) => (
              <Link key={a.id} className="result" to={'/article/' + a.id} onClick={onClose}>
                <span>{a.title}</span>
                <Status status={a.status} />
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </>
        )}
        {!assets.length && !articles.length && <Empty title="未找到结果" />}
      </div>
    </Modal>
  );
}
createRoot(document.getElementById('root')).render(<App />);
