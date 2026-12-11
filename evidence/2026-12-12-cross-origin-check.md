# Cross-origin check — 12 Dec 2026, ~01:15 WIB

Question: does the one-line snippet record on a prototype that is NOT hosted on FirstTest's domain?

Setup (run by the AI QA assistant, labelled "AI QA run"):
- Prototype: `examples/plain-html/` (two static pages, "Brewlist"), served with `python -m http.server 5173` → origin `http://localhost:5173`.
- Snippet: `<script src="https://firsttest-omega-ten.vercel.app/t.js" data-firsttest="…">` (production bundle).
- Test created on production via `POST /api/tests` (task "Join the waitlist.", success URL contains `/thanks.html`).
- Tester path in Chrome: production `/go/:id` → Start → redirected to `localhost:5173/index.html?ft=…` → tapped the "Join · free" badge (looks like a button, does nothing) → "Get on the waitlist" link → `thanks.html`.

Result read back from `GET /api/tests/:id?key=…` (production):

```
tester: AI QA run | device desktop | success | ease 4 | Cross-origin check: the Join badge looked clickable.
       0 start  /index.html                                                   
    5506 click  /index.html                            Join · free           DEAD
    7617 click  /index.html                            Get on the waitlist    changed
    8136 nav    /thanks.html                                                  
    8137 done   /thanks.html                                                  
Round 1: 1 / 1 | dead/tester 1
stuck: [('dead', 'Join · free', '/index.html')]
fixes: ['Make “Join · free” do something']
```

What this shows:
- `t.js` loaded from the FirstTest domain and showed the task bar on another origin; events were accepted cross-origin (CORS).
- The badge tap was classified as a dead click; the link tap was credited as working even though it caused a full page load.
- Success was detected from the URL on the second page, and the tester was sent back to FirstTest's feedback page; rating and comment were saved.

Cleanup: the test and its session were deleted from the database afterwards; the local server was stopped.
