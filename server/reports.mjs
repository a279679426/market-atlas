export const cik = {
  NVDA: '0001045810',
  AAPL: '0000320193',
  MSFT: '0000789019',
  AMZN: '0001018724',
  GOOGL: '0001652044',
  META: '0001326801',
  AMD: '0000002488',
  TSLA: '0001318605',
  JPM: '0000019617',
  XOM: '0000034088',
};
const definitions = [
  {
    name: '利润表',
    rows: [
      ['营业收入', ['RevenueFromContractWithCustomerExcludingAssessedTax', 'Revenues', 'SalesRevenueNet']],
      ['毛利', ['GrossProfit']],
      ['营业利润', ['OperatingIncomeLoss']],
      ['净利润', ['NetIncomeLoss', 'ProfitLoss']],
    ],
  },
  {
    name: '资产负债表',
    rows: [
      ['总资产', ['Assets']],
      ['总负债', ['Liabilities']],
      [
        '股东权益',
        ['StockholdersEquity', 'StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest'],
      ],
      ['现金及现金等价物', ['CashAndCashEquivalentsAtCarryingValue']],
    ],
  },
  {
    name: '现金流量表',
    rows: [
      ['经营活动现金流', ['NetCashProvidedByUsedInOperatingActivities']],
      ['投资活动现金流', ['NetCashProvidedByUsedInInvestingActivities']],
      ['融资活动现金流', ['NetCashProvidedByUsedInFinancingActivities']],
    ],
  },
];
const DAY = 86400000;
function reportedSeries(facts, tags) {
  return tags.flatMap((tag, rank) =>
    (facts[tag]?.units?.USD ?? [])
      .filter((row) => ['10-K', '10-Q', '10-K/A', '10-Q/A'].includes(row.form) && Number.isFinite(row.val))
      .map((row) => ({
        ...row,
        rank,
        days: row.start ? Math.round((Date.parse(row.end) - Date.parse(row.start)) / DAY) : 0,
      })),
  );
}
function latestByEnd(rows) {
  const ranked = rows.toSorted(
    (a, b) => a.end.localeCompare(b.end) || b.rank - a.rank || a.filed.localeCompare(b.filed),
  );
  return new Map(ranked.map((x) => [x.end, x]));
}
function periodSeries(rows, annual, balance) {
  if (balance) {
    return latestByEnd(rows.filter((x) => !x.start && (!annual || x.form.startsWith('10-K'))));
  }
  if (annual)
    return latestByEnd(rows.filter((x) => x.days >= 320 && x.days <= 390 && x.form.startsWith('10-K')));
  const result = latestByEnd(rows.filter((x) => x.days >= 70 && x.days <= 110));
  const yearToDate = latestByEnd(rows.filter((x) => x.days >= 70 && x.days <= 390));
  const entries = [...yearToDate.values()];
  for (const current of entries) {
    if (result.has(current.end) || current.days < 150) continue;
    const previous = entries
      .filter(
        (r) =>
          r.start === current.start &&
          r.rank === current.rank &&
          current.days - r.days >= 70 &&
          current.days - r.days <= 110,
      )
      .at(-1);
    if (previous) result.set(current.end, { ...current, val: current.val - previous.val, derived: true });
  }
  return result;
}
export async function readFinancials(code, requestText, cached) {
  const company = cik[code];
  if (!company) return { groups: [], status: 'error' };
  const url = 'https://data.sec.gov/api/xbrl/companyfacts/CIK' + company + '.json';
  return cached(
    'financials:' + code,
    24 * 3600000,
    async () => {
      const doc = JSON.parse(
        await requestText(url, {
          timeout: 10,
          maxBytes: 15_000_000,
          agent: 'Market Atlas educational finance dashboard',
        }),
      );
      const facts = doc.facts?.['us-gaap'];
      if (!facts) throw Error('SEC 公司数据未返回');
      const groups = definitions.map((definition, index) => {
        const periods = Object.fromEntries(
          [
            ['季度', false],
            ['年度', true],
          ].map(([key, annual]) => {
            const series = definition.rows.map(([label, tags]) => ({
              label,
              map: periodSeries(reportedSeries(facts, tags), annual, index === 1),
            }));
            const dates = [...new Set(series.flatMap((s) => [...s.map.keys()]))].sort().reverse().slice(0, 6);
            return [
              key,
              {
                dates,
                rows: series.map(({ label, map }) => ({
                  label,
                  items: dates.map((d) => {
                    const item = map.get(d);
                    return item ? { value: item.val, derived: !!item.derived } : null;
                  }),
                })),
              },
            ];
          }),
        );
        return { name: definition.name, periods };
      });
      return { groups, source: 'SEC EDGAR', url: 'https://www.sec.gov/edgar/browse/?CIK=' + company };
    },
    () => ({ groups: [], status: 'error' }),
  );
}
