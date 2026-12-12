# Backend live smoke test — 12 Dec 2026 (WIB)

Production: https://firsttest-omega-ten.vercel.app (Vercel, Neon Postgres free plan). Run by the AI coding assistant; test data removed afterwards (`pnpm db:reset-sample`).

> **Snapshot from 12 Dec.** Two things changed since: the unit tests grew from 20 to 66, and visitor runs on the sample are now listed in their own card, so the sample's Round 2 stays 5/5 (here it showed 6/6).

## `pnpm verify`
lint ✓ · typecheck ✓ · 20/20 unit tests ✓ (`tests/metrics.test.ts`, `tests/validate.test.ts`) · `next build` ✓ (9 API routes).

## API checks (live)
| Check | Result |
|---|---|
| `GET /api/public/tests/demo` | 200, task + success URL, no key fields |
| `GET /api/tests/demo?key=demo` | 10 fixture sessions, Round 1 2/5 → Round 2 5/5 |
| Wrong dashboard key | 403 |
| `OPTIONS /api/sessions/:id/events` from another origin | 204, `Access-Control-Allow-Origin: *` |
| `/t.js` | 200, `application/javascript`, minified bundle |
| 9 pages + icon + share image | all 200 without login |

Local (same database, before deploy): create test → start session (start URL keeps query + hash) → events (text/plain body accepted) → end twice (first outcome kept, rating + comment merged) → Round 2 → next session lands in Round 2; invalid events 400; unknown session 404; sample test refuses new rounds (403). Test records deleted.

## Tester flow on production (Chrome, real `t.js`)
`/go/demo` → name "QA live" → StudyNook. Recorded and read back from the API:

```
start > click:Tomorrow > nav > click:3:00 PM > click:Room B2 · 4 s > nav > click:Room B2 layout(dead) > click:Book this room > nav > done
outcome success (detected from the /demo-app/booked URL) · ease 4 · comment saved · Round 2 showed 6/6 · no console errors
```

The dead click on the room picture was the one deliberate mistake; it was detected as dead (no page change).
