# MAX CARD FINANCE PRO 41
Arabic RTL, local single-owner financial workspace. V41 begins at zero, with no entries, debts, wallets, pending deposits, capital movements, reconciliation, audit events or archived periods. At launch, the workspace removes previous project-specific localStorage keys beginning with mc_finance_ except the three V41 keys. No legacy migration; V41 JSON restores only. Old downloaded files, other browsers and offline devices are not remotely erased. Unrelated localStorage keys are retained. Close old tabs and launch the updated app on each device. The financial engine remains schema 4 internally and workspaceGeneration is 41.
 
## Features
- Dashboard, operational shortcuts, global search (Ctrl/Cmd+K), reconciliation readiness and backup-request date.
- Charge sales and purchase journal, salary withdrawals, deposit register and review, expenses, receivables and payables, capital and native-currency wallets.
- Explicit financial approval; linked audit trail; immutable sealed periods; independent wallet reconciliation; USD cents, SYP whole units, USDT six decimals.
- Period reports, monthly text reports, CSV export with formula-injection mitigation, browser PDF print, Excel/CSV charge import and JSON backup/restore.
- Responsive dark/light layouts, local preferences, sound and motion controls, offline app shell.
- No partnership functionality. No payment-provider API, cloud sync, server authentication or remote data deletion. This is a local tool; no sensitive data should be committed to the public repo.
- Opening capital and wallet balances must be configured from real figures. Default rates start at zero.
 
## Verification
Run the existing accounting, analytics, period, clean-workspace, deposit and confirmation tests, and the Playwright browser suites on desktop/tablet/mobile. GitHub Pages deployment is gated by tests. This release is a staged refactor of the existing tested accounting engine, not a ground-up rewrite of every module.

## V42 — workflow layout
- Five collapsible navigation groups: daily operations, funds and balances, audit and closure, reports and documents, and administration. The dashboard stays separate. Navigation uses the same group definition as preferences.
- Dashboard leads with grouped financial indicators and operating activity, followed by quick actions, audit readiness, recent transactions and charts. Display order is customizable inside each group.
- Settings are grouped into accounts/data and appearance/navigation, with accessible expandable sections. Quick-entry dialog is split into daily operations and funds/debts.
- No financial calculations, storage keys, schema, backup compatibility, or existing V41 records are changed. This release does not reset data.

## V43 — Smart Interface
- Purple visual refresh, local favorites, financial alert center, mobile bottom navigation, focus mode, equal-length prior-period profit comparison, section + record search, draggable KPI ordering within each group (numeric ordering remains available in settings), sortable read-only tables and sticky headers. Existing live financial form previews are preserved. Table sorting/filtering affects display only. Alert badge counts categories, not individual records; no push or background notifications.
- Existing V41 storage keys, accounting formulas and backup compatibility unchanged. Native chart point title/keyboard focus improved; no external chart library or cloud sync. Small phone favorites remain configurable through their strip; focus is in the header. Settings now have keyboard-accessible tabs and charts show a readout on focus, tap or hover. No complete redesign of the existing forms or virtualized rendering.

## V44 — Premium Workspace
- Section tabs, command palette (Ctrl+Shift+P), optional icon rail, desktop read-only financial sidebar, local save status, widget choices and one-step undo for supported display preferences. No simultaneous editing of two ledgers.
- Explicit local drafts for new operations and deposits; restore requires confirmation, drafts never affect totals. Existing transaction previews and approvals retained. Mobile forms use a full-height layout with sticky calculation preview.
- Daily operation journals: saved per-section date/amount/status filters, global sort, configurable page size, mobile record cards, preview dialog, sticky selection column. Selection/export covers all matching rows, not just the current page. Existing column customization remains. Activity timeline is optional.
- Existing V41 data keys, financial formulas and no-partnership policy unchanged. No full framework rewrite, virtualized ledger, custom column resizing, or cloud sync. Drafts are stored locally in preferences; not a financial backup. The displayed table is paginated, while filtering still scans local records.

Drafts are saved only by explicit user action; approval clears only the draft actually saved/restored in that form. Exported display preferences omit draft contents, and resetting/importing display preferences retains local drafts.

## V45 — Wide Studio
Full-width desktop and tablet workspace, redesigned violet sidebar, compact SVG header controls, simplified section ribbons, flatter surfaces and faster motion. New locally synthesized Velvet/Crystal/Minimal sound cues with lower gain and shorter envelopes; existing volume, mute and motion preferences retained. No changes to accounting or V41 storage. Tablet layout is responsive; narrow tablets use a drawer and landscape tablets use a wide grid. No external font or audio asset required.

## V46 — Signature UI
Unified dark/light visual system, quiet page backgrounds, descriptive section headers, rectangular financial cards with compact icon blocks, consistent controls, polished tables, forms, empty states and status cues. Wide responsive layouts and previous V45 interaction sounds retained. Presentation-only; existing workspace and accounting unchanged.

## V47 — Clean Signature (fresh start)
Explicit owner-requested reset of all earlier local financial records and drafts. Workspace, preferences and studio use new V47 keys; prior mc_finance_ keys are deleted when the new app launches. The initial balance and records are zero; earlier-generation JSON restores are rejected. New V47 records persist across reloads. Signature visual design and accounting formulas remain intact. This is not remote deletion of offline devices, downloaded exports, or backups; close all old tabs and open V47 on every device. Unrelated storage is preserved.

## V48 — Navigation Studio
Rebuilt sidebar from accordion groups to flat labeled sections with independent scrolling, a new two-row header with full search control, grouped quick commands and tabs, and a popover for display utilities. All existing sections remain available, including icon-only rail mode. V47 financial storage and generation are unchanged; no second reset. Service worker asset URLs and cache updated.

V48.1: fixes the toolbar's inherited fixed icon widths, prevents overlapping action targets, and explicitly hides desktop-only split view controls on narrower screens. New cache version; V47 financial data remains unchanged.

## V49 — Neon Horizon
Independent single-stylesheet RTL presentation rebuild; older CSS layers no longer load. New face-on raised neon financial tiles, ambient animation, refined responsive shell, forms, tables, dialogs and report styling. Local priorities assistant ranks existing alerts; it never modifies financial data or uses external AI. New Web Audio cues for 20 interaction categories with per-action tonal variation, preview, volume, mute and reduced-motion options. V47 data generation and accounting engine remain unchanged. The existing application view/transaction controllers are reused rather than rewriting tested financial logic.


## V50 — Frost Glass
- Original silver-frost conifer wallpaper, charcoal/slate glass surfaces, semantic translucent financial cards, floating navigation, native-inspired spring easing and accessible motion preferences.
- Dark steel appearance is applied once to existing display preferences; other V47 preferences, records, drafts, workspace keys, accounting engine and confirmation logic are retained. Light mode remains available.
- Locally hosted WebP wallpaper is included in the offline cache. No external service or network dependency was added.
