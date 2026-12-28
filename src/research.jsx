import React, { useState } from 'react';
import {
  useResource,
  Tabs,
  num,
  dollars,
  Status,
  Link,
  SourceLink,
  Loading,
  Empty,
  SectionTitle,
} from './ui.jsx';

function Options({ q }) {
  const [type, select] = useState('买入看涨'),
    [strike, set] = useState(Math.round(q.price)),
    [premium, pay] = useState(2),
    [count, size] = useState(1);
  const ratio = type === '买入看涨' ? 1 : -1;
  const pnl = (s) => (Math.max(0, ratio * (s - strike)) - premium) * 100 * count;
  return (
    <>
      <SectionTitle
        title="期权到期盈亏模拟"
        action={
          <SourceLink href={'https://finance.yahoo.com/quote/' + q.code + '/options/'}>
            查看外部期权链
          </SourceLink>
        }
      />
      <p className="muted">
        行权价和权利金是可编辑的假设值。每份合约按 100 股计算，忽略税费和提前行权。参考股价 {dollars(q.price)} ·{' '}
        {q.source}
      </p>
      <Tabs items={['买入看涨', '买入看跌']} value={type} onChange={select} />
      <div className="filterbar">
        {[
          ['行权价', strike, set],
          ['每股权利金', premium, pay],
          ['合约数量', count, size],
        ].map(([label, v, fn]) => (
          <label className="form-label" key={label}>
            {label}
            <input
              type="number"
              min=".01"
              step={fn === size ? 1 : 0.01}
              value={v}
              onChange={(e) => fn(e.target.value)}
            />
          </label>
        ))}
      </div>
      {strike > 0 && premium > 0 && count > 0 && Number.isInteger(+count) ? (
        <>
          <p>
            到期盈亏平衡价　
            {+strike + ratio * premium < 0 ? '无非负平衡价' : dollars(+strike + ratio * premium)}
            　·　支付权利金　{dollars(premium * 100 * count)}
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>情景</th>
                  <th>到期股价</th>
                  <th>合约净盈亏</th>
                </tr>
              </thead>
              <tbody>
                {[-20, -10, -5, 0, 5, 10, 20].map((n) => {
                  const s = q.price * (1 + n / 100);
                  return (
                    <tr key={n}>
                      <td>
                        {n > 0 ? '+' : ''}
                        {n}%
                      </td>
                      <td>{dollars(s)}</td>
                      <td className={pnl(s) >= 0 ? 'positive' : 'negative'}>{dollars(pnl(s))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>请输入正数和整数份合约。</p>
      )}
    </>
  );
}
function Venues({ venues }) {
  const [week, choose] = useState('');
  const weeks = Array.from(new Set(venues.rows.map((r) => r.date)))
    .sort()
    .reverse();
  const rows = venues.rows.filter((r) => r.date === (week || weeks[0])).sort((a, b) => b.volume - a.volume);
  const total = rows.reduce((s, r) => s + r.volume, 0);
  return (
    <>
      <SectionTitle title="FINRA · 另类交易系统（ATS）" action={<Status status={venues.status} />} />
      <p className="muted">
        按周披露的 ATS 成交记录。数据有发布延迟，仅覆盖报告系统内的场所。
        <SourceLink href="https://otctransparency.finra.org/otctransparency/AtsIssueData">
          FINRA 原始数据
        </SourceLink>
      </p>
      {!weeks.length ? (
        <Empty title="暂时无法获取成交周报" />
      ) : (
        <>
          <div className="filterbar">
            <select value={week || weeks[0]} onChange={(e) => choose(e.target.value)} aria-label="周报日期">
              {weeks.map((w) => (
                <option key={w} value={w}>
                  {w} 当周
                </option>
              ))}
            </select>
            <b>{num(total, 0)} 股</b>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>交易场所</th>
                  <th>股数</th>
                  <th>成交笔数</th>
                  <th>占比</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.mpid}>
                    <td>{r.name}</td>
                    <td>{num(r.volume, 0)}</td>
                    <td>{num(r.trades, 0)}</td>
                    <td>{num((100 * r.volume) / total)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
export function Research({ q }) {
  const [view, choose] = useState('公司公告');
  const { value, error } = useResource('research/' + q.code);
  const filter = { 公司公告: /^(10-[QK]|8-K|DEF 14A)/, 股东披露: /13[GD]/i, 内部人: /^(3|4|5|144)(\/A)?$/ };
  const docs = value?.filings.rows.filter((r) => filter[view]?.test(r.form)) || [];
  return (
    <div className="research">
      <Tabs
        items={[...Object.keys(filter), '场外交易', '期权情景', '关联公司']}
        value={view}
        onChange={choose}
      />
      {view === '期权情景' ? (
        <Options q={q} />
      ) : view === '关联公司' ? (
        <>
          <p className="muted">按行业或产业主题关联，未核实采购合同关系。</p>
          {q.info.related.map((c) => (
            <Peer key={c} code={c} />
          ))}
        </>
      ) : !value ? (
        error ? (
          <Empty title={error} />
        ) : (
          <Loading label="获取监管披露" />
        )
      ) : view === '场外交易' ? (
        <Venues venues={value.venues} />
      ) : (
        <>
          <SectionTitle title="SEC EDGAR · 最近申报" action={<Status status={value.filings.status} />} />
          <p className="muted">
            {
              {
                公司公告: '年报、季报、重大事件和股东会文件。',
                股东披露: '13D / 13G 及其修订文件，披露部分实际受益人信息，未覆盖全部股东。',
                内部人: 'Form 3、4、5 及 144，含持仓变动与拟出售通知。',
              }[view]
            }{' '}
            <SourceLink href={'https://www.sec.gov/edgar/browse/?CIK=' + q.code}>查看完整档案</SourceLink>
          </p>
          {docs.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>申报日期</th>
                    <th>表单</th>
                    <th>文件</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d) => (
                    <tr key={d.url}>
                      <td>{d.date}</td>
                      <td>{d.form}</td>
                      <td>
                        <SourceLink href={d.url}>{d.description || '查看原文'}</SourceLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="当前数据中没有此类披露" />
          )}
        </>
      )}
    </div>
  );
}
function Peer({ code }) {
  const { value: q } = useResource('quote/' + code);
  return (
    <Link to={'/asset/' + code} className="work-row">
      <strong>
        {code}　{q?.name}
      </strong>
      <span>{q?.sector}</span>
      <Status status={q?.status} />
      <b>{dollars(q?.price)}</b>
    </Link>
  );
}
