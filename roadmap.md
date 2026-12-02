# Import roadmap
- [x] Inspect public source and external services
- [x] Import Arabic ACTES web pages, design system, and media
- [x] Verify routes, calculator, engineers, join, and review-link handling
- [ ] Verify published offline installation (blocked by publication)
- [ ] Migrate existing CRM schema/records/users (blocked by source exports)
- [ ] Verify production submissions with safe read-back/cleanup (blocked by CRM administration access)
- [ ] Rebuild native mobile/desktop wrappers for new published URL (blocked by publication and external native packaging)

## Customer reference flows
- [x] Port isolated residential/commercial calculation rules and catalog items
- [x] Implement branching wizard, hours, inverter, storage, extras, and result actions
- [x] Verify both new flows and unchanged industrial/agricultural paths

## Daylight interface and study windows
- [x] Match daylight colors and buttons to reference user presentation
- [x] Unify large report windows and accessible zoom/pan/page controls
- [x] Verify mobile/desktop reports, downloads, navigation, and unchanged calculations

## Live main-project synchronization
- [x] Read approved engineers, profiles, reviews, catalog, and prices only from the main-project bridge
- [x] Refresh engineer and customer-flow data whenever their pages open
- [x] Send customer service, quote, and report requests through the main-project bridge
- [x] Apply remotely published formulas and customer-flow configuration safely
- [ ] Publish `formulas` and `flow` from the main project's public bridge (blocked: requires changes in that project)
- [x] Verify live reads and mocked submissions without creating real requests

## API-only quote items
- [x] Remove legacy accessory requirements and preset item fallback data from customer quotes
- [x] Verify API-only quote output and live commercial inverter-to-result journey (47 tests passed; live mobile quote matched API items without MC4)

## Compact choice screens
- [x] Scope compact choice rows, titles, fields, and navigation to customer and engineer forms
- [x] Verify mobile/desktop choices, backtracking, live quote, and unchanged large study windows (47 tests passed; live residential/commercial quotes and SLD zoom verified)

## Logo identity and refined document presentation
- [x] Match screens to actual logo colors and compact consumption/hour controls
- [x] Group live panel mounts in an inline expandable choice section
- [x] Refine proportional document windows and readable mobile previews without changing exports
- [x] Verify live flow, report types, zoom, downloads, and existing tests (47 passed; mobile/desktop quote, PVsyst, feasibility, SLD and quote PDF download verified)

## Screenshot-inspired customer presentation
- [x] Refine choice grids, selected states, empty compact consumption field, and panel mounts
- [x] Refine document windows with fixed controls and document-only zoom
- [x] Verify live flows, reports, downloads, pinch zoom, and existing tests (47 tests; live residential/commercial flows, quote download and all study previews; pinch changed document zoom while header and browser scale stayed fixed)

## Exact reference presentation
- [x] Match vertical battery choices, expandable mounts, and ordered result actions
- [x] Match document windows, fixed actions, and initial full-width previews
- [x] Verify live mobile commercial and desktop residential flows, quote download, all study previews, fixed-header zoom, and 47 passing tests
