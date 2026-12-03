# MAX CARD FINANCE PRO — Screenshot-based dashboard redesign

The dashboard now follows the supplied dark-neon SaaS reference layout (RTL right sidebar, sticky top bar, four live KPI cards, area/line chart, profit-source doughnut, historical table). **All figures are calculated from actual local ledger entries, never hard-coded demo data.**

Main runtime: `index.html`, self-contained with inlined CSS/JS. Editable source: `js/app.js`, `js/engine.js`, `css/dashboard-reference.css`. Existing financial operations remain on the same accounting engine and localStorage key.

Chart toggle supports weekly (7 days) and monthly (6 months), both clipped to the selected date range. The doughnut shows only positive profit-source contributions; expenses and losses are in net profit, not the doughnut. The salary provider commission is informational only and never reduces site profit.

Checks: `node tests/finance_reference.test.cjs` plus the repository's existing finance and file tests. Visual browser check: `python tests/browser_reference.py` using Chromium Playwright. The test-only seeded screenshot is not part of production data.

This is a local-first browser accounting app, not a secure cloud database. Export and protect JSON backups regularly.