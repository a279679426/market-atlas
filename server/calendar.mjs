// Public date-only entries use a local reminder time, separate from any official publication timestamp.
export async function chinaDates(sort, cached, requestText) {
  const reports = sort === 'APPOINT_PUBLISH_DATE';
  const reportName = reports ? 'RPT_PUBLIC_BS_APPOIN' : 'RPTA_APP_IPOAPPLY';
  const url =
    'https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=' +
    reportName +
    '&columns=ALL&pageSize=30&pageNumber=1&sortColumns=' +
    sort +
    '&sortTypes=-1&source=WEB&client=WEB';
  const result = await cached(
    'calendar:' + sort,
    10800000,
    async () => {
      const raw = JSON.parse(await requestText(url)).result.data;
      const rows = raw.flatMap((row) => {
        const day = row[sort]?.slice(0, 10);
        if (!day || !row.SECURITY_NAME_ABBR || (reports && row.ACTUAL_PUBLISH_DATE)) return [];
        const tag = reports ? '预约披露' : sort === 'LISTING_DATE' ? '新股上市' : '新股申购';
        return [
          {
            id: 'cn-' + sort + '-' + row.SECURITY_CODE + '-' + day,
            name: row.SECURITY_NAME_ABBR + ' ' + row.SECURITY_CODE + ' · ' + tag,
            type: reports ? '财报' : 'IPO',
            time: new Date(day + 'T09:00:00+08:00').toISOString(),
            dateOnly: true,
            day,
            country: '中国',
            previous: '—',
            forecast: '—',
            actual: '—',
            source: '东方财富',
            url: reports ? 'https://data.eastmoney.com/bbsj/' : 'https://data.eastmoney.com/xg/xg/default.html',
          },
        ];
      });
      return { rows };
    },
    () => ({ rows: [], status: 'sample' }),
  );
  return result.rows.map((r) => ({ ...r, status: result.status }));
}
