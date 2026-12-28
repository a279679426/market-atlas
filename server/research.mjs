import { cik } from './reports.mjs';
export function research(code, cached, requestText) {
  const fallback = () => ({ rows: [], status: 'error' });
  if (!Object.hasOwn(cik, code)) return null;
  const filings = cached(
    'filings:' + code,
    21600000,
    async () => {
      const id = cik[code];
      const result = JSON.parse(
        await requestText('https://data.sec.gov/submissions/CIK' + id + '.json', {
          agent: 'MarketAtlas research contact local@localhost',
        }),
      );
      const rec = result.filings.recent;
      const rows = rec.form
        .map((form, i) => ({
          form,
          date: rec.filingDate[i],
          description: rec.primaryDocDescription[i],
          url:
            'https://www.sec.gov/Archives/edgar/data/' +
            Number(id) +
            '/' +
            rec.accessionNumber[i].replaceAll('-', '') +
            '/' +
            rec.primaryDocument[i],
        }))
        .filter((r) => /^(10-K|10-Q|8-K|4|3|5|144|SCHEDULE 13[DG]|SC 13[DG]|DEF 14A)/i.test(r.form))
        .slice(0, 180);
      if (!rows.length) throw Error();
      return { rows, industry: result.sicDescription, site: result.website };
    },
    fallback,
  );
  const venues = cached(
    'ats:' + code,
    43200000,
    async () => {
      const payload = {
        limit: 5000,
        compareFilters: [
          { fieldName: 'issueSymbolIdentifier', compareType: 'EQUAL', fieldValue: code },
          { fieldName: 'summaryTypeCode', compareType: 'EQUAL', fieldValue: 'ATS_W_SMBL_FIRM' },
          {
            fieldName: 'weekStartDate',
            compareType: 'GREATER_THAN',
            fieldValue: new Date(Date.now() - 70 * 86400000).toISOString().slice(0, 10),
          },
        ],
      };
      const rows = JSON.parse(
        await requestText('https://api.finra.org/data/group/otcMarket/name/weeklySummary', {
          payload,
          timeout: 12,
        }),
      )
        .filter((r) => r.issueSymbolIdentifier === code && r.summaryTypeCode === 'ATS_W_SMBL_FIRM')
        .map((r) => ({
          date: r.weekStartDate,
          name: r.marketParticipantName,
          volume: r.totalWeeklyShareQuantity,
          trades: r.totalWeeklyTradeCount,
          mpid: r.MPID,
        }));
      if (!rows.length) throw Error();
      return { rows };
    },
    fallback,
  );
  return Promise.all([filings, venues]).then(([filings, venues]) => ({ filings, venues }));
}
