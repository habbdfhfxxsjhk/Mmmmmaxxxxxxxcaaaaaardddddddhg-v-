# MAX CARD FINANCE PRO — Windows Workspace

[دليل التشغيل بالعربية](README_AR.md)

Arabic RTL financial audit app built as a single self-contained `index.html` with an interactive Windows 11-inspired shell, taskbar, Start-style launcher, and working window controls. CSS and JS source copies also live in `css/` and `js/`, but the main entrypoint does not load them externally.

## Salary withdrawal settlement

Inputs: date, withdrawal amount (USD), provider commission **%**, site profit commission **%**, Sham Cash USD purchase fee **in fixed USD**.

Net = round(site commission in cents) − round(provider commission in cents) − fixed Sham Cash fee in cents.

Example: $100 × (7% − 3%) − $2 = **$2 net profit**. The result is posted once to profit and accounting capital, with detailed immutable event history for archived cycles at the application level. Legacy records remain readable without changing their historical figures.

## Other features

Date-filtered dashboard; charging audit; deposits in Syrian Pound, Sham Cash USD, USDT and user-defined currencies; expense ledger; receivables/payables with partial repayments; capital movements; archived periods; monthly comparison; CSV and print-to-PDF reports; JSON backup/restore.

## Checks

```bash
node tests/finance.test.cjs
node tests/check-files.cjs
```

## Deploy

GitHub Settings → Pages → Source **GitHub Actions**, push to `main`. The existing `.github/workflows/pages.yml` handles deployment.

**Caution:** Browser localStorage only. No server database, multi-device sync, or tamper-proof security. Back up JSON frequently and never commit private accounting data to public GitHub. The Windows look is a web simulation, not a native operating system.

The salary withdrawal preview now computes and distinguishes **live profit vs loss**, warns about uncovered provider/Sham fees, and calculates the minimum site commission for breakeven; its preview does not post to the ledger until submission.

Salary settlement correction: provider commission % is INFORMATIONAL ONLY and is NOT deducted from site profit. Net salary profit = withdrawal * site profit % / 100 - fixed Sham Cash USD purchase charge. Pre-correction saved operations are preserved until explicitly revised in an open cycle.

## UI upgrade / fonts
Cairo for Arabic, Inter for Latin numerals/text (Google Fonts), and optional pinned Lucide Icons with bundled inline SVG fallbacks. The source loads fonts non-blockingly; the accounting system renders without third-party dependencies. New settings control wallpaper line styles/intensity, accent colours, button glow/3D, font size, dashboard shortcuts/favourites, date defaults, presentation compactness, and financial configuration. Data remains browser-local.


## Ultra-Smooth Motion & Micro-interactions
Progressive reveal for sections, dashboard counter transitions, fine-pointer glow tracking, and soft window/menu/dialog/table transitions. Control motion level (ultra, balanced, minimal, off), count-up and pointer glow in Settings > Appearance. Honors `prefers-reduced-motion`, touch devices and app motion opt-out. Calculations are synchronous; animations are visual only.
Run `python tests/browser_motion.py` for Chromium interaction checks (requires Playwright).

### Neon button family and line wallpapers
The UI now distinguishes four button types: pill, rounded rectangle, ghost/glass, and icon buttons. Interactive previews in the Settings appearance center navigate to their respective pages. Wallpaper styles (diagonal tech traces, grid, soft, none) and line opacity are user-controlled. CSS motion settings and `prefers-reduced-motion` are respected. Test with `python tests/browser_buttons.py` and `python tests/browser_motion.py`.


### Dashboard shell update
RTL right sidebar on desktop; accessible mobile off-canvas drawer; sticky quick-search topbar (Ctrl+K), as-of-today local accounting capital indicator, and a recent local audit activity panel. No backend notifications or cloud sync are implied.