// FirstTest snippet: <script src="https://…/t.js" data-firsttest="<testId>" defer></script>
// Bundled to public/t.js by `pnpm build:snippet`. Silent for normal visitors: it
// only wakes up for a tester session (opened from the tester link, ?ft=…).
// Records clicks, page changes and timing. Never keystrokes or input values.
// Speaks the tester's language, passed in the tester link (?ftl=en|id).
// When the success page is reached the clock stops, but the tester stays on that
// page (they usually want to see what they made) until they choose to give feedback.
import { redactUrl } from "../lib/url";
import * as rec from "../lib/recorder";
import type { TestEvent } from "../lib/types";

type Outcome = rec.Finish;

/** a finished task whose feedback step is still open, so a page reload keeps the button */
const FEEDBACK_KEY = "firsttest.feedback.v1";
const FEEDBACK_TTL_MS = 30 * 60 * 1000;
type Pending = { testId: string; href: string; task: string; ms: number; at: number; lang: "en" | "id" };

const COPY = {
  en: {
    label: "Your task · FirstTest",
    region: "FirstTest task",
    time: "Time on task",
    done: "I’m done",
    quit: "Give up",
    ok: "✓ Task complete",
    no: "Ended",
    reached: "✓ You reached the goal. Look around, then tell us how it went.",
    feedback: "Give feedback →",
  },
  id: {
    label: "Tugasmu · FirstTest",
    region: "Tugas FirstTest",
    time: "Waktu pengerjaan",
    done: "Selesai",
    quit: "Menyerah",
    ok: "✓ Tugas selesai",
    no: "Berakhir",
    reached: "✓ Kamu sudah sampai di tujuan. Lihat-lihat dulu, lalu beri penilaian.",
    feedback: "Beri penilaian →",
  },
};
type Copy = (typeof COPY)["en"];

const CSS = `
:host { all: initial; }
.wrap { position: fixed; left: 0; right: 0; bottom: 0; z-index: 2147483647; padding: 8px; pointer-events: none;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.bar { pointer-events: auto; max-width: 768px; margin: 0 auto; box-sizing: border-box; display: flex; align-items: center; gap: 16px;
  background: #1a1a17; color: #fff; border-radius: 12px; padding: 12px 12px 12px 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,.25); }
.text { flex: 1; min-width: 0; }
.label { font: 10px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.62); margin: 0; }
.task { font-size: 15px; line-height: 1.35; margin: 2px 0 0; }
.ctl { display: flex; align-items: center; gap: 8px; }
.clock { font: 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: rgba(255,255,255,.72); font-variant-numeric: tabular-nums; }
button, .status, .go { font-family: inherit; font-size: 14px; font-weight: 500; line-height: 1; height: 36px; padding: 0 12px; border-radius: 8px; border: 0; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.done { background: #ffe066; color: #1a1a17; }
.done:hover { background: #ffd633; }
.quit { background: transparent; color: rgba(255,255,255,.88); box-shadow: inset 0 0 0 1px rgba(255,255,255,.32); }
.quit:hover { background: rgba(255,255,255,.1); }
button:focus-visible { outline: 2px solid #ffe066; outline-offset: 2px; }
.status { cursor: default; }
.go { background: #ffe066; color: #1a1a17; text-decoration: none; white-space: nowrap; justify-content: center; }
.go:hover { background: #ffd633; }
.go:focus-visible { outline: 2px solid #ffe066; outline-offset: 2px; }
.status.ok { background: #ffe066; color: #1a1a17; }
.status.no { background: rgba(255,255,255,.1); color: #fff; }
@media (max-width: 639px) { .bar { flex-direction: column; align-items: stretch; gap: 10px; padding: 12px; } .go { flex: 1; } }
`;

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// only set while this file first runs, so read it now
const SCRIPT = document.currentScript as HTMLScriptElement | null;

function boot() {
  const script = SCRIPT ?? document.querySelector<HTMLScriptElement>("script[data-firsttest]");
  const testId = script?.dataset.firsttest;
  if (!script || !testId) return;
  if (!rec.init(testId)) {
    // the task is over but feedback is still open (e.g. the tester reloaded the success page)
    const p = pendingFeedback(testId);
    if (p) {
      const lang = p.lang === "id" ? "id" : "en"; // the session (and its language) is gone by now
      mount(p.task, COPY[lang], lang).finished(p.href, p.ms);
    }
    return; // not a tester session: do nothing at all
  }

  const api = new URL(script.src, location.href).origin;
  const post = (path: string, body: unknown) =>
    fetch(api + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).then((r) => {
      if (!r.ok) throw new Error(`FirstTest ${r.status}`);
    });
  // query values can hold typed text or private keys: only their names leave the browser
  const send = (sessionId: string, events: TestEvent[]) =>
    post(`/api/sessions/${sessionId}/events`, { events: events.map((e) => ({ ...e, url: redactUrl(e.url) })) });

  fetch(`${api}/api/public/tests/${encodeURIComponent(testId)}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((test: { task: string; successUrlContains?: string }) => {
      const lang = rec.sessionLang();
      const ui = mount(test.task, COPY[lang], lang);
      let ending = false;

      /** reachedGoal: the success page opened by itself, so let the tester look at it first */
      async function end(outcome: Outcome, reachedGoal = false) {
        if (ending) return;
        ending = true;
        ui.ended(outcome);
        const r = await rec.finish(outcome, send);
        detach();
        if (!r) return;
        // cross-origin: from the builder's site back to FirstTest's feedback page
        const href = `${api}/go/${r.testId}/done?session=${r.sessionId}&outcome=${outcome}`;
        const ended = post(`/api/sessions/${r.sessionId}/end`, { outcome }).catch(() => {});
        if (reachedGoal) {
          savePending({ testId: r.testId, href, task: test.task, ms: r.durationMs, at: Date.now(), lang });
          ui.finished(href, r.durationMs);
          return;
        }
        await ended;
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        setTimeout(() => location.assign(href), outcome === "success" ? 1100 : 300);
      }

      ui.onDone = () => void end("success");
      ui.onGiveUp = () => void end("gave_up");
      const detach = rec.attach({
        successUrlContains: test.successUrlContains,
        send,
        onSuccess: () => void end("success", true),
      });
    })
    .catch(() => {
      /* test gone or API down: stay invisible rather than break the prototype */
    });
}

function pendingFeedback(testId: string): Pending | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(FEEDBACK_KEY) ?? "null") as Pending | null;
    if (p && p.testId === testId && Date.now() - p.at < FEEDBACK_TTL_MS) return p;
  } catch {
    /* storage blocked or bad JSON: no button */
  }
  return null;
}
function savePending(p: Pending) {
  try {
    sessionStorage.setItem(FEEDBACK_KEY, JSON.stringify(p));
  } catch {
    /* storage blocked: the button still shows on this page */
  }
}

function mount(task: string, t: Copy, lang: string) {
  const host = document.createElement("div");
  host.setAttribute(rec.UI_ATTR, "");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${CSS}</style>
    <div class="wrap"><div class="bar" role="region" lang="${lang}" aria-label="${t.region}">
      <div class="text"><p class="label">${t.label}</p><p class="task"></p></div>
      <div class="ctl"><span class="clock" aria-label="${t.time}">00:00</span>
        <button type="button" class="done">${t.done}</button>
        <button type="button" class="quit">${t.quit}</button></div>
    </div></div>`;
  root.querySelector(".task")!.textContent = task;
  document.body.appendChild(host);

  let over = false;
  const ui = {
    onDone: () => {},
    onGiveUp: () => {},
    ended(outcome: Outcome) {
      if (over) return;
      over = true;
      clearInterval(timer);
      const ctl = root.querySelector(".ctl")!;
      ctl.querySelectorAll("button").forEach((b) => b.remove());
      const s = document.createElement("span");
      s.setAttribute("role", "status");
      s.className = `status ${outcome === "success" ? "ok" : "no"}`;
      s.textContent = outcome === "success" ? t.ok : t.no;
      ctl.appendChild(s);
    },
    /** success page reached: stop here, show the final time and a way to the feedback step */
    finished(href: string, ms: number) {
      ui.ended("success");
      clockEl.textContent = clock(ms);
      // the sentence says it all: drop the badge, announce the sentence instead
      root.querySelector(".ctl .status")?.remove();
      const msg = root.querySelector(".task")!;
      msg.setAttribute("role", "status");
      msg.textContent = t.reached;
      const a = document.createElement("a");
      a.className = "go";
      a.href = href;
      a.textContent = t.feedback;
      a.onclick = () => {
        try {
          sessionStorage.removeItem(FEEDBACK_KEY);
        } catch {
          /* ignore */
        }
      };
      root.querySelector(".ctl")!.appendChild(a);
    },
  };
  root.querySelector<HTMLButtonElement>(".done")!.onclick = () => ui.onDone();
  root.querySelector<HTMLButtonElement>(".quit")!.onclick = () => ui.onGiveUp();

  const clockEl = root.querySelector(".clock")!;
  const tick = () => {
    const s = rec.getSnapshot();
    if (s) clockEl.textContent = clock(Date.now() - s.startedAt);
  };
  tick();
  const timer = setInterval(tick, 1000);

  // keep the end of the page reachable above the bar
  const bar = root.querySelector<HTMLElement>(".bar")!;
  const base = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
  const pad = () => {
    document.body.style.paddingBottom = `${base + bar.offsetHeight + 16}px`;
    // a field focused near the bottom (Tab, tap) scrolls clear of the bar instead of under it
    document.documentElement.style.scrollPaddingBottom = `${bar.offsetHeight + 16}px`;
  };
  pad();
  new ResizeObserver(pad).observe(bar);
  return ui;
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
