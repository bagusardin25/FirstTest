// FirstTest recorder core. Framework-free on purpose: the sample prototype uses
// it directly today, and P6 bundles this same file into /t.js for any prototype.
//
// Records clicks, page changes and timing only. Never reads keystrokes or the
// value of any input. Only active for a tester session (?ft=<sessionId>), which
// is kept in sessionStorage so it survives page loads inside the prototype.
// The tester link also passes the tester's language (&ftl=en|id) for the task bar,
// and the session's test id (&ftt=). The link's test wins over the page's own
// data-firsttest, so a stale script tag (from an older test) can't send the tester to
// the wrong task or feedback page; a page that hosts any test (StudyNook) relies on it.

import { isLang, type Lang } from "./i18n";
import type { EventTarget as FtTarget, TestEvent } from "./types";

/** Put this attribute on FirstTest's own UI so clicks and DOM changes there are ignored. */
export const UI_ATTR = "data-firsttest-ui";

/**
 * data-firsttest="*": a shared sample prototype (StudyNook) that hosts any test.
 * The session's test then comes from the tester link (&ftt=<testId>), not from the page.
 */
export const ANY_TEST = "*";

/** target.tag for clicks inside a contenteditable editor (not a real tag name) */
export const EDITOR_TAG = "editor";

const KEY = "firsttest.rec.v1";
const ENDED_KEY = "firsttest.ended.v1";
const CHANGE_WINDOW_MS = 1000;
const NAV_POLL_MS = 250;
/** a page change this soon after a click is credited to that click */
const NAV_CREDIT_MS = 3000;
const FLUSH_EVERY_MS = 4000;
const INTERACTIVE =
  'a[href],button,input,select,textarea,label,summary,[role=button],[role=tab],[role=link],[role=checkbox],[role=radio],[role=menuitem],[role=option],[onclick],[tabindex]:not([tabindex="-1"])';
const LANDMARKS = new Set(["main", "header", "nav", "footer", "aside", "form", "dialog"]);

export type Finish = "success" | "missed_goal" | "gave_up";

export interface RecState {
  sessionId: string;
  testId: string;
  /** epoch ms when this page first saw the session */
  startedAt: number;
  events: TestEvent[];
  /** how many events the server already has */
  sent: number;
  /** last URL we recorded, to spot page changes (also across full page loads) */
  lastUrl: string;
  /** the tester's language for the task bar (?ftl=); sessions stored before it existed read as "en" */
  lang?: Lang;
  /** data-firsttest of the page it started on: only pages with the same value resume it */
  host?: string;
  /** sessions stored before `host` existed: started on a page that hosts any test */
  anyTest?: boolean;
}

type Send = (sessionId: string, events: TestEvent[]) => Promise<unknown>;

// ── tiny store (works with React's useSyncExternalStore) ─────────
let state: RecState | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null");
  } catch {
    state = null;
  }
}
function set(next: RecState | null) {
  state = next;
  if (next) window.sessionStorage.setItem(KEY, JSON.stringify(next));
  else window.sessionStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
export function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
export function getSnapshot(): RecState | null {
  load();
  return state;
}
export function getServerSnapshot(): RecState | null {
  return null;
}
/** The running session's task-bar language ("en" when none, or for sessions stored before ?ftl=). */
export function sessionLang(): Lang {
  return getSnapshot()?.lang ?? "en";
}

// ── helpers ────────────────────────────────────────────────────
/** pathname + search, without our own ?ft=, ?ftl= and ?ftt= parameters */
export function cleanUrl(href = window.location.href): string {
  const u = new URL(href, window.location.origin);
  u.searchParams.delete("ft");
  u.searchParams.delete("ftl");
  u.searchParams.delete("ftt");
  return u.pathname + u.search;
}

/** Is this page the test's success page? Always false when the test has none. */
export function onSuccessPage(successUrlContains?: string): boolean {
  return !!successUrlContains && cleanUrl().includes(successUrlContains);
}

/**
 * What pressing "I'm done" means. With a success page set, saying "done" anywhere
 * else is not a finished task: the tester thought they were done ("missed_goal").
 */
export function doneOutcome(successUrlContains?: string): Finish {
  return !successUrlContains || onSuccessPage(successUrlContains) ? "success" : "missed_goal";
}

function endedIds(): string[] {
  try {
    return JSON.parse(window.sessionStorage.getItem(ENDED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function fieldLabel(n: Element): string {
  const labels = (n as HTMLInputElement).labels;
  const text = labels?.[0]?.textContent ?? n.closest("label")?.textContent ?? "";
  return text.replace(/\s+/g, " ").trim().slice(0, 40);
}

function textOf(n: Element): string {
  const tag = n.tagName.toLowerCase();
  // form fields: describe the field, never its value
  if (tag === "input" || tag === "textarea" || tag === "select")
    return (
      n.getAttribute("aria-label") ||
      // the field's own label reads better than its placeholder, which is example text
      fieldLabel(n) ||
      n.getAttribute("placeholder") ||
      n.getAttribute("name") ||
      `${tag}${n.getAttribute("type") ? `[${n.getAttribute("type")}]` : ""}`
    );
  // rich-text editors (contenteditable) hold what the tester typed: name the editor, never its text
  if (n instanceof HTMLElement && n.isContentEditable) {
    const editor = n.closest("[contenteditable]");
    return (
      editor?.getAttribute("aria-label") ||
      editor?.getAttribute("aria-placeholder") ||
      editor?.getAttribute("data-placeholder") ||
      "text editor"
    );
  }
  const raw =
    n.getAttribute("aria-label") ||
    (n instanceof HTMLImageElement ? n.alt : "") ||
    (n instanceof HTMLElement ? n.innerText : n.textContent) ||
    "";
  const first = raw
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .find(Boolean);
  if (!first) return tag;
  return first.length > 40 ? `${first.slice(0, 39)}…` : first;
}

function selectorOf(n: Element): string {
  const parts: string[] = [];
  let cur: Element | null = n;
  while (cur && cur !== document.body && parts.length < 4) {
    const tag = cur.tagName.toLowerCase();
    if (cur.id && !/[:«»]/.test(cur.id)) {
      parts.unshift(`#${cur.id}`);
      break;
    }
    let p = tag;
    const role = cur.getAttribute("role");
    if (role) p += `[role=${role}]`;
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const same = Array.from(parent.children).filter((c) => c.tagName === cur!.tagName);
      if (same.length > 1) p += `:nth-of-type(${same.indexOf(cur) + 1})`;
    }
    parts.unshift(p);
    if (LANDMARKS.has(tag)) break;
    cur = parent;
  }
  return parts.join(" > ");
}

export function describe(el: Element): FtTarget {
  const hit = el.closest(INTERACTIVE);
  const node = hit ?? el;
  // a click into a rich-text editor places the cursor: a working control, recorded like a text field
  if (node instanceof HTMLElement && node.isContentEditable)
    return { tag: EDITOR_TAG, text: textOf(node), selector: selectorOf(node), interactive: true };
  const interactive = !!hit || getComputedStyle(node).cursor === "pointer";
  return { tag: node.tagName.toLowerCase(), text: textOf(node), selector: selectorOf(node), interactive };
}

function push(e: TestEvent) {
  if (!state) return;
  set({ ...state, events: [...state.events, e] });
}
const now = () => (state ? Date.now() - state.startedAt : 0);

// ── lifecycle ──────────────────────────────────────────────────

/**
 * Start a session when the page was opened with ?ft=<sessionId>, or resume the
 * one already running in this tab. Returns true when recording should run.
 * pageTest is the page's own data-firsttest: a test id, or ANY_TEST.
 */
export function init(pageTest: string): boolean {
  load();
  const params = new URL(window.location.href).searchParams;
  const ft = params.get("ft");
  // the tester link names the session's test; older links without it fall back to the page's
  const owner = params.get("ftt") || (pageTest === ANY_TEST ? null : pageTest);
  if (ft && owner && state?.sessionId !== ft && !endedIds().includes(ft)) {
    const url = cleanUrl();
    const ftl = params.get("ftl");
    set({
      sessionId: ft,
      testId: owner,
      startedAt: Date.now(),
      events: [{ t: 0, type: "start", url }],
      sent: 0,
      lastUrl: url,
      lang: isLang(ftl) ? ftl : "en",
      host: pageTest,
    });
  }
  return resumesOn(state, pageTest);
}

/** Does this tab's session belong on a page whose script says data-firsttest=pageTest? */
export function resumesOn(s: RecState | null, pageTest: string): boolean {
  if (!s) return false;
  const host = s.host ?? (s.anyTest ? ANY_TEST : s.testId);
  return host === pageTest;
}

let lastMutationAt = 0;

/**
 * Listen for clicks and page changes. Calls onSuccess once when the URL
 * contains successUrlContains. Returns a function that stops listening.
 */
export function attach(opts: { successUrlContains?: string; send: Send; onSuccess: () => void }): () => void {
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let succeeded = false;

  const observer = new MutationObserver((records) => {
    if (records.some((r) => !(r.target instanceof Element ? r.target : r.target.parentElement)?.closest(`[${UI_ATTR}]`)))
      lastMutationAt = Date.now();
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });

  function checkNav() {
    if (!state) return;
    const url = cleanUrl();
    if (url !== state.lastUrl) {
      const t = now();
      // a slow page load still counts as the click "doing something"
      let idx = -1;
      for (let i = state.events.length - 1; i >= 0 && t - state.events[i].t <= NAV_CREDIT_MS; i--)
        if (state.events[i].type === "click") {
          idx = i;
          break;
        }
      const events = state.events.map((e, i) => (i === idx ? { ...e, changed: true } : e));
      set({ ...state, lastUrl: url, events: [...events, { t, type: "nav", url }] });
    }
    if (!succeeded && opts.successUrlContains && url.includes(opts.successUrlContains)) {
      succeeded = true;
      opts.onSuccess();
    }
  }

  function onClick(ev: MouseEvent) {
    const el = ev.target instanceof Element ? ev.target : null;
    if (!el || !state || el.closest(`[${UI_ATTR}]`)) return;
    const clickedAt = Date.now();
    const url = cleanUrl();
    const index = state.events.length;
    const sessionId = state.sessionId;
    push({
      t: now(),
      type: "click",
      url,
      x: Math.round(ev.clientX),
      y: Math.round(ev.clientY),
      target: describe(el),
      changed: false,
    });
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (!state || state.sessionId !== sessionId) return;
      const changed = lastMutationAt >= clickedAt || cleanUrl() !== url;
      if (changed)
        set({ ...state, events: state.events.map((e, i) => (i === index ? { ...e, changed: true } : e)) });
    }, CHANGE_WINDOW_MS);
    timers.add(timer);
  }

  function flushSettled() {
    if (!state) return;
    // hold back recent events: a click may still be marked changed=true
    const cutoff = now() - NAV_CREDIT_MS - 200;
    let end = state.sent;
    while (end < state.events.length && state.events[end].t <= cutoff) end++;
    if (end === state.sent) return;
    const batch = state.events.slice(state.sent, end);
    set({ ...state, sent: end });
    opts.send(state.sessionId, batch).catch(() => {});
  }

  window.addEventListener("click", onClick, true);
  const navTimer = setInterval(checkNav, NAV_POLL_MS);
  const flushTimer = setInterval(flushSettled, FLUSH_EVERY_MS);
  checkNav();

  return () => {
    window.removeEventListener("click", onClick, true);
    clearInterval(navTimer);
    clearInterval(flushTimer);
    timers.forEach(clearTimeout);
    observer.disconnect();
  };
}

/** End the session: record the final event, send what is left, stop recording in this tab. */
export async function finish(outcome: Finish, send: Send) {
  if (!state) return null;
  const s = state;
  const t = now();
  const url = cleanUrl();
  // clicks from the last second: settle `changed` now instead of waiting
  const events: TestEvent[] = s.events.map((e) =>
    e.type === "click" && !e.changed && t - e.t < CHANGE_WINDOW_MS + 200
      ? { ...e, changed: lastMutationAt >= s.startedAt + e.t || e.url !== url }
      : e,
  );
  // "I'm done" pressed, whether or not it reached the goal (missed_goal), is a "done" event
  events.push({ t, type: outcome === "gave_up" ? "giveup" : "done", url });
  window.sessionStorage.setItem(ENDED_KEY, JSON.stringify([...endedIds(), s.sessionId].slice(-20)));
  set(null);
  await send(s.sessionId, events.slice(s.sent)).catch(() => {});
  return { sessionId: s.sessionId, testId: s.testId, durationMs: t };
}
