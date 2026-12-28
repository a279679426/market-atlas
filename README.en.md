# Market Atlas

[简体中文](README.md) · **English** · [Project details](https://a279679426.github.io/en/market-atlas.html)

## How can I combine a market calendar, charts and research notes in a React dashboard?

Explore a market calendar, quote charts and research reports in one classroom demo. Follow a topic from the overview to its supporting data.

```mermaid
flowchart LR
  A["Market data"] --> B["Worker routes"] --> C["Topics and events"] --> D["Charts and reports"]
```

## Quick start

Use Node.js 24 to build both the React client and the server worker.

```sh
npm ci
npm run build
```

Inspect the `client/` assets and `dist/server/index.js`. For a UI preview run `npx vite --host 127.0.0.1` and open the printed URL.

## Usage notes

Full queries require worker routes and external sources. A client-only preview may lack API data. Treat bundled quotes as demonstration data.

## Files and resources

[src/main.jsx](src/main.jsx) · [server/worker.mjs](server/worker.mjs) · [server/calendar.mjs](server/calendar.mjs) · [build.mjs](build.mjs)
