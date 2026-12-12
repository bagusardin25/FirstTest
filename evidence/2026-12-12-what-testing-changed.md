# What testing changed — evidence (12 Dec 2026, ~01:15 WIB)

Backs the "What testing changed while building" section on the landing page (`components/testing-log.tsx`; first titled "What testing changed — so far").
Who tested: the builder and an AI QA assistant (Claude Code). No outside testers yet **at the time of writing**.

> **Superseded for testers (12 Dec, evening):** from Round 3 the builder's friends tested FirstTest. See [real-rounds-3-5.md](2026-12-12-real-rounds-3-5.md). The findings below (01–05 here, 06–09 in [Experiment 01](2026-12-12-experiment-01.md)) are unchanged and still describe what testing changed before that.

| # | Found while testing | Changed | Where to check |
|---|---|---|---|
| 01 | Live run on 12 Dec: the fix text read "…on /demo-app/room/b2?date=tomorrow&time=15" — problems were grouped by full address, so one confusing picture would split per date/time | Grouped by page; query strings ignored (`pagePath` in `lib/metrics.ts`) | `pnpm test` → `tests/metrics.test.ts` › "groups the same dead click on one page across different query strings" |
| 02 | Phone run on StudyNook (dev server): a room-link tap was logged as a dead click; the next page took 1147 ms, the check stopped at 1000 ms | A page change within 3 s credits the click | `lib/recorder.ts` › `NAV_CREDIT_MS = 3000` |
| 03 | Builder review on a phone: the Round 1 → Round 2 result was below the fold | Phone-only result strip in the hero (bottom edge at 503 px of 812) | `app/page.tsx` (link with `lg:hidden`) |
| 04 | 375 px check: landing page was 385 px wide (screen-reader-only labels escaped the lab table's scroll box) | Table wrapper made `relative`; section grid `grid-cols-1` | Re-measured below |
| 05 | Empty dashboard offered "Start Round 2" with zero testers | Button shown only when the current round has testers | `app/d/[id]/dashboard.tsx` |

Git note: rows 02–05 were found and fixed on 11–12 Dec before the repository's first commit (`c027686`, 12 Dec 00:24 WIB), so git only shows the fixed code. Row 01 has its before and after in git: the old grouping is in `05b5e03`, the fix and its test in `5e749cd`.

## Re-measured 12 Dec ~01:10 WIB — page width at a 375 px viewport (local, real API)

`document.documentElement.scrollWidth` vs `innerWidth`, built-in browser, mobile emulation:

| Page | scrollWidth | viewport |
|---|---|---|
| `/` | 375 | 375 |
| `/new` | 375 | 375 |
| `/go/demo` | 375 | 375 |
| `/go/demo/done` | 375 | 375 |
| `/d/demo?key=demo` (after data loaded) | 375 | 375 |
| `/d/demo/log?key=demo` | 375 | 375 |
| `/demo-app` | 375 | 375 |
| `/demo-app/room/b2` | 375 | 375 |
| `/demo-app/booked` | 375 | 375 |

No page scrolls sideways.
