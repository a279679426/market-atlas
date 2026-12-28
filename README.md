# 经纬市场

**简体中文** · [English](README.en.md) · [项目详情](https://a279679426.github.io/market-atlas.html)

## 怎样把行情图表、市场日历和研究简报放在同一页？

从市场日历、行情图表和研究简报三个入口浏览金融信息，适合课堂演示不同信息如何在一个页面中关联。

```mermaid
flowchart LR
  A["市场数据"] --> B["Worker 路由"] --> C["主题与日历"] --> D["图表与简报"]
```

## 快速开始

用 Node.js 24 安装依赖并构建 React 前端与服务端 Worker。

```sh
npm ci
npm run build
```

查看 `client/` 中的静态资源和 `dist/server/index.js`。仅查看界面时可执行 `npx vite --host 127.0.0.1`，打开终端显示的地址。

## 使用说明

完整查询依赖 Worker 路由和外部数据源。前端预览可能缺少接口数据，内置行情适合演示。

## 相关文件

[src/main.jsx](src/main.jsx) · [server/worker.mjs](server/worker.mjs) · [server/calendar.mjs](server/calendar.mjs) · [build.mjs](build.mjs)
