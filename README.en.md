# Market Atlas

[简体中文](README.md) · **English** · [Project details](https://a279679426.github.io/en/market-atlas.html)

## How can I combine a market calendar, charts and research notes in a React dashboard?

Explore a market calendar, quote charts and research reports in one classroom demo. Follow a topic from the overview to its supporting data.

```mermaid
flowchart LR
  A["Market data"] --> B["Worker routes"] --> C["Topics and events"] --> D["Charts and reports"]
```

## Quick start

Build and preview the client locally with Node.js 24.

```sh
npm ci
npx vite build --outDir client
python3 -m http.server 8080 --bind 127.0.0.1 --directory client
```

Open http://127.0.0.1:8080/ in your browser. The static server requires Python 3. For development, use `npx vite --host 127.0.0.1` instead.

## Usage notes

The Vite client built on Node.js 24 and opened in a browser. Full packaging stopped while copying the missing .openai/hosting.json. Live market feeds were not tested.

Full queries require worker routes and external sources. A client-only preview may lack API data. Treat bundled quotes as demonstration data.

## Files and resources

[src/main.jsx](src/main.jsx) · [server/worker.mjs](server/worker.mjs) · [server/calendar.mjs](server/calendar.mjs) · [build.mjs](build.mjs)
