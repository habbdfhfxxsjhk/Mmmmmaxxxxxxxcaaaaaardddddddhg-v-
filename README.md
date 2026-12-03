# MAX CARD FINANCE PRO

[دليل التشغيل بالعربية](README_AR.md)

The entrypoint `index.html` is a self-contained Arabic RTL accounting UI (CSS and JavaScript inlined to prevent blank screens from missing assets). Source copies are in `css/` and `js/`. No build step is required.

Includes date-filtered dashboard, charging and salary withdrawal audit, deposits, expenses, debts, capital movements, archived cycles, monthly reports, CSV, browser PDF and JSON backup.

Run: `node tests/finance.test.cjs && node tests/check-files.cjs`

Publish using repository Settings > Pages > GitHub Actions (existing `.github/workflows/pages.yml`).

**Safety:** Browser-only localStorage; no server database, cross-device sync, strong tamper-proof audit locking or automatic off-device backup. Use test data until independently verified. Do not commit private accounting data to this public repository.
