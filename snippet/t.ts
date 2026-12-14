// FirstTest snippet: <script src="https://…/t.js" data-firsttest="<testId>" defer></script>
// Bundled to public/t.js by `pnpm build:snippet`. Silent for normal visitors: it
// only wakes up for a tester session (opened from the tester link, ?ft=…).
// Records clicks, page changes and timing. Never keystrokes or input values.
// Speaks the tester's language, passed in the tester link (?ftl=en|id).
// When the success page is reached the clock stops, but the tester stays on that
// page (they usually want to see what they made) until they choose to give feedback.
// "I'm done" pressed anywhere else, on a test that has a success page, is recorded
// as missed_goal: the tester thought they were done, which the builder needs to see.
// The tester link names the session's test (&ftt=), which wins over this page's own
// data-firsttest: a stale script tag still shows the right task and feedback page.
// data-firsttest="*" (the StudyNook sample) hosts any test.
import { redactUrl } from "../lib/url";
import * as rec from "../lib/recorder";
import type { TestEvent } from "../lib/types";

type Outcome = rec.Finish;

/** a finished task whose feedback step is still open, so a page reload keeps the button */
const FEEDBACK_KEY = "firsttest.feedback.v1";
const FEEDBACK_TTL_MS = 30 * 60 * 1000;
/** holds the id of the session whose tester hid the bar: a new session always starts with it open */
const FOLD_KEY = "firsttest.fold.v2";
/** host: data-firsttest of the page it was saved on; only such a page shows it again (any: older saves on "*") */
type Pending = {
  testId: string;
  href: string;
  task: string;
  ms: number;
  at: number;
  lang: "en" | "id";
  host?: string;
  any?: boolean;
};

const COPY = {
  en: {
    label: "Your task · FirstTest",
    region: "FirstTest task",
    time: "Time on task",
    done: "I’m done",
    quit: "Give up",
    ok: "✓ Task complete",
    no: "Ended",
    reached: "You reached the goal. Look around, then tell us how it went.",
    feedback: "Give feedback →",
    hide: "Hide",
    show: "Show task",
  },
  id: {
    label: "Tugasmu · FirstTest",
    region: "Tugas FirstTest",
    time: "Waktu pengerjaan",
    done: "Selesai",
    quit: "Menyerah",
    ok: "✓ Tugas selesai",
    no: "Berakhir",
    reached: "Kamu sudah sampai di tujuan. Lihat-lihat dulu, lalu beri penilaian.",
    feedback: "Beri penilaian →",
    hide: "Sembunyikan",
    show: "Lihat tugas",
  },
};
type Copy = (typeof COPY)["en"];

const CSS = `
:host { all: initial; }
.wrap { position: fixed; left: 0; right: 0; bottom: 0; z-index: 2147483647; padding: 8px; pointer-events: none;
  padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px));
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.bar { pointer-events: auto; max-width: 768px; margin: 0 auto; box-sizing: border-box; display: flex; align-items: center; gap: 16px;
  background: #1a1a17; color: #fff; border-radius: 12px; padding: 12px 12px 12px 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,.25); }
.text { flex: 1; min-width: 0; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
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
.fold { height: 24px; padding: 0 8px; font-size: 12px; background: transparent; color: rgba(255,255,255,.75);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.22); flex-shrink: 0; }
.fold:hover { background: rgba(255,255,255,.1); }
.folded .task { display: none; }
.go { background: #ffe066; color: #1a1a17; text-decoration: none; white-space: nowrap; justify-content: center; }
.go:hover { background: #ffd633; }
.go:focus-visible { outline: 2px solid #ffe066; outline-offset: 2px; }
.status.ok { background: #ffe066; color: #1a1a17; }
.status.no { background: rgba(255,255,255,.1); color: #fff; }
.tick { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-right: 8px;
  border-radius: 999px; background: #ffe066; color: #1a1a17; font-size: 12px; font-weight: 700; vertical-align: -3px; }
/* Motion runs once per change, never in a loop: on a builder's page FirstTest counts
   any change after a click as a response, and its own docs warn that pages that
   keep animating can hide dead clicks. Reduced-motion users get no motion. */
@keyframes ft-in { from { opacity: 0; transform: translateY(12px); } }
@keyframes ft-morph { from { opacity: .55; transform: scale(.97); } }
@keyframes ft-pop { from { opacity: 0; transform: scale(.6); } }
@keyframes ft-fade { from { opacity: 0; transform: translateY(4px); } }
@media (prefers-reduced-motion: no-preference) {
  .bar.enter { animation: ft-in 250ms cubic-bezier(.2,.7,.2,1) both; }
  .bar.morph { animation: ft-morph 200ms ease-out; }
  .tick { animation: ft-pop 300ms cubic-bezier(.34,1.56,.64,1) both; }
  .go { animation: ft-fade 200ms ease-out 150ms both; }
}
@media (max-width: 639px) {
  .wrap { padding: 6px; padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px)); }
  .bar { flex-direction: column; align-items: stretch; gap: 8px; padding: 10px 12px; }
  .task { font-size: 14px; }
  button, .status, .go { height: 34px; }
  .fold { height: 24px; }
  .done, .quit, .go { flex: 1; justify-content: center; }
  /* hidden on a phone: a small pill in the corner (clock + "Show task"), the page stays free */
  .bar.folded { flex-direction: row; align-items: center; gap: 10px; width: fit-content; margin: 0 0 0 auto;
    padding: 5px 5px 5px 14px; border-radius: 999px; }
  .folded .label, .folded .done, .folded .quit { display: none; }
  .folded .text { flex: 0 0 auto; order: 2; }
  .folded .ctl { order: 1; }
  .folded .fold { height: 30px; padding: 0 12px; }
}
`;

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// only set while this file first runs, so read it now
const SCRIPT = document.currentScript as HTMLScriptElement | null;

function boot() {
  const script = SCRIPT ?? document.querySelector<HTMLScriptElement>("script[data-firsttest]");
  const pageTest = script?.dataset.firsttest;
  if (!script || !pageTest) return;
  if (!rec.init(pageTest)) {
    // the task is over but feedback is still open (e.g. the tester reloaded the success page)
    const p = pendingFeedback(pageTest);
    if (p) {
      const lang = p.lang === "id" ? "id" : "en"; // the session (and its language) is gone by now
      mount(p.task, COPY[lang], lang, "", false).finished(p.href, p.ms);
    }
    return; // not a tester session: do nothing at all
  }

  const testId = rec.getSnapshot()!.testId; // the page's own test, or the one the tester link named
  const lang = rec.sessionLang();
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

  // ?lang: the sample test has an Indonesian version of its task
  fetch(`${api}/api/public/tests/${encodeURIComponent(testId)}?lang=${lang}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((test: { task: string; successUrlContains?: string }) => {
      const snap = rec.getSnapshot();
      // slide in on the session's first page only, not on every page load after that
      const firstPage = !!snap && snap.events.length <= 1 && snap.lastUrl === rec.cleanUrl();
      const ui = mount(test.task, COPY[lang], lang, snap?.sessionId ?? "", firstPage);
      let ending = false;

      /** reachedGoal: the success page opened by itself, so let the tester look at it first */
      async function end(outcome: Outcome, reachedGoal = false) {
        if (ending) return;
        ending = true;
        const s = rec.getSnapshot();
        if (reachedGoal && s) {
          // one change on screen, straight to the goal message and the feedback button
          // (showing "✓ Task complete" first and swapping it a second later read as a flicker)
          const href = `${api}/go/${s.testId}/done?session=${s.sessionId}&outcome=${outcome}`;
          const ms = Date.now() - s.startedAt;
          ui.finished(href, ms);
          savePending({ testId: s.testId, href, task: test.task, ms, at: Date.now(), lang, host: pageTest });
          const r = await rec.finish(outcome, send);
          detach();
          if (r) post(`/api/sessions/${r.sessionId}/end`, { outcome }).catch(() => {});
          return;
        }
        ui.ended(outcome);
        const r = await rec.finish(outcome, send);
        detach();
        if (!r) return;
        // cross-origin: from the builder's site back to FirstTest's feedback page
        const href = `${api}/go/${r.testId}/done?session=${r.sessionId}&outcome=${outcome}`;
        await post(`/api/sessions/${r.sessionId}/end`, { outcome }).catch(() => {});
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        setTimeout(() => location.assign(href), outcome === "success" ? 1100 : 300);
      }

      ui.onDone = () => void end(rec.doneOutcome(test.successUrlContains));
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

function pendingFeedback(pageTest: string): Pending | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(FEEDBACK_KEY) ?? "null") as Pending | null;
    const host = p?.host ?? (p?.any ? rec.ANY_TEST : p?.testId);
    const mine = !!p && host === pageTest;
    if (p && mine && Date.now() - p.at < FEEDBACK_TTL_MS) return p;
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

/** sessionId: whose "hide" choice to remember (per session, so the next tester starts with the task in view) */
function mount(task: string, t: Copy, lang: string, sessionId: string, enter: boolean) {
  const host = document.createElement("div");
  host.setAttribute(rec.UI_ATTR, "");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${CSS}</style>
    <div class="wrap"><div class="bar" role="region" lang="${lang}" aria-label="${t.region}">
      <div class="text"><div class="head"><p class="label">${t.label}</p>
        <button type="button" class="fold" aria-expanded="true">${t.hide}</button></div><p class="task"></p></div>
      <div class="ctl"><span class="clock" aria-label="${t.time}">00:00</span>
        <button type="button" class="done">${t.done}</button>
        <button type="button" class="quit">${t.quit}</button></div>
    </div></div>`;
  root.querySelector(".task")!.textContent = task;
  if (enter) root.querySelector(".bar")!.classList.add("enter");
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
      root.querySelector(".bar")!.classList.remove("folded");
      root.querySelector(".fold")?.remove();
      const msg = root.querySelector(".task")!;
      msg.setAttribute("role", "status");
      const tick = document.createElement("span");
      tick.className = "tick";
      tick.setAttribute("aria-hidden", "true");
      tick.textContent = "✓";
      msg.replaceChildren(tick, t.reached);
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
  // phones: the bar can shrink to a small pill so it covers less of the page
  const barEl = root.querySelector<HTMLElement>(".bar")!;
  const fold = root.querySelector<HTMLButtonElement>(".fold")!;
  const setFolded = (on: boolean) => {
    barEl.classList.toggle("folded", on);
    fold.textContent = on ? t.show : t.hide;
    fold.setAttribute("aria-expanded", String(!on));
    try {
      sessionStorage.setItem(FOLD_KEY, on ? sessionId : "");
    } catch {
      /* ignore */
    }
  };
  fold.onclick = () => {
    setFolded(!barEl.classList.contains("folded"));
    // replay the short settle animation on every toggle
    barEl.classList.remove("morph", "enter");
    void barEl.offsetWidth;
    barEl.classList.add("morph");
  };
  try {
    if (sessionId && sessionStorage.getItem(FOLD_KEY) === sessionId) setFolded(true);
  } catch {
    /* ignore */
  }
  root.querySelector<HTMLButtonElement>(".done")!.onclick = () => ui.onDone();
  root.querySelector<HTMLButtonElement>(".quit")!.onclick = () => ui.onGiveUp();

  const clockEl = root.querySelector(".clock")!;
  const tick = () => {
    const s = rec.getSnapshot();
    if (s) clockEl.textContent = clock(Date.now() - s.startedAt);
  };
  tick();
  const timer = setInterval(tick, 1000);

  // keep the end of the page reachable above the bar; the wrap includes the phone's
  // safe area (home indicator), so the last field or button is never left under it
  const wrapEl = root.querySelector<HTMLElement>(".wrap")!;
  const base = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
  const pad = () => {
    document.body.style.paddingBottom = `${base + wrapEl.offsetHeight}px`;
    // a field focused near the bottom (Tab, tap) scrolls clear of the bar instead of under it
    document.documentElement.style.scrollPaddingBottom = `${wrapEl.offsetHeight}px`;
  };
  pad();
  new ResizeObserver(pad).observe(wrapEl);

  // a tapped field near the bottom can still end up under the bar (a Round 8 tester's
  // success-page field on a phone, where tapping doesn't scroll and the keyboard moves
  // the page): once the field has focus, lift it clear of the bar
  const clear = () => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || !el.matches("input, textarea, select") || root.contains(el)) return;
    const bar = wrapEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (bar.height && r.bottom > bar.top - 8 && r.top < bar.bottom) window.scrollBy({ top: r.bottom - bar.top + 16 });
  };
  document.addEventListener("focusin", () => setTimeout(clear, 250));
  window.visualViewport?.addEventListener("resize", () => setTimeout(clear, 100));
  return ui;
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
