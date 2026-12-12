// Turns a session's raw events into a readable step list for the expandable
// tester row. Pure, so it can be unit-tested with the detectors.
import type { Lang } from "./i18n";
import { RAGE_WINDOW_MS, sessionEvents } from "./metrics";
import type { Session, SessionAnalysis } from "./types";

export type StepKind = "start" | "click" | "dead" | "rage" | "pause" | "nav" | "done" | "giveup";

export interface Step {
  t: number;
  kind: StepKind;
  text: string;
  detail?: string;
}

const q = (s?: string) => `“${s ?? "?"}”`;

const en = {
  start: "Started on",
  nav: "Opened",
  done: "Finished the task",
  saidDone: "Pressed “I’m done” before the success page",
  giveup: "Gave up",
  rage: (label: string, n: number) => `Clicked ${label} ${n}× in a row`,
  click: (label: string) => `Clicked ${label}`,
  nothing: "nothing happened",
  rageDetail: "rage clicks",
  paused: (s: number) => `Paused ${s}s`,
  thenGaveUp: "then gave up",
  then: (label: string) => `then ${label}`,
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    start: "Mulai di",
    nav: "Membuka",
    done: "Menyelesaikan tugas",
    saidDone: "Menekan “Selesai” sebelum halaman sukses",
    giveup: "Menyerah",
    rage: (label, n) => `Klik ${label} ${n}× berturut-turut`,
    click: (label) => `Klik ${label}`,
    nothing: "tidak terjadi apa-apa",
    rageDetail: "klik frustrasi",
    paused: (s) => `Jeda ${s}s`,
    thenGaveUp: "lalu menyerah",
    then: (label) => `lalu ${label}`,
  },
};

export function sessionSteps(session: Session, analysis: SessionAnalysis, lang: Lang = "en"): Step[] {
  const t = COPY[lang];
  const events = [...sessionEvents(session)].sort((a, b) => a.t - b.t);
  const deadTimes = new Set(analysis.deadClicks.map((d) => d.t));
  const steps: Step[] = [];

  // clicks that belong to a rage burst are folded into one step
  const rageAt = new Map(analysis.rageClicks.map((r) => [r.t, r]));
  const swallowed = new Set<number>();
  for (const r of analysis.rageClicks) {
    const burst = events.filter(
      (e) => e.type === "click" && e.t >= r.t && e.t - r.t <= RAGE_WINDOW_MS * (r.count - 1) && e.target?.selector === r.selector,
    );
    burst.slice(1, r.count).forEach((e) => swallowed.add(e.t));
  }

  for (const e of events) {
    if (swallowed.has(e.t)) continue;
    if (e.type === "start") steps.push({ t: e.t, kind: "start", text: t.start, detail: e.url });
    else if (e.type === "nav") steps.push({ t: e.t, kind: "nav", text: t.nav, detail: e.url });
    else if (e.type === "done")
      steps.push({ t: e.t, kind: "done", text: session.outcome === "missed_goal" ? t.saidDone : t.done, detail: e.url });
    else if (e.type === "giveup") steps.push({ t: e.t, kind: "giveup", text: t.giveup, detail: e.url });
    else if (e.type === "click") {
      const rage = rageAt.get(e.t);
      if (rage) {
        steps.push({
          t: e.t,
          kind: "rage",
          text: t.rage(q(rage.label), rage.count),
          detail: deadTimes.has(e.t) ? t.nothing : t.rageDetail,
        });
      } else if (deadTimes.has(e.t)) {
        steps.push({ t: e.t, kind: "dead", text: t.click(q(e.target?.text)), detail: t.nothing });
      } else {
        steps.push({ t: e.t, kind: "click", text: t.click(q(e.target?.text)) });
      }
    }
  }

  for (const h of analysis.hesitations) {
    steps.push({
      t: h.start + 1, // right after the event the pause follows
      kind: "pause",
      text: t.paused(Math.round((h.end - h.start) / 1000)),
      detail: h.nextLabel === "gave up" ? t.thenGaveUp : t.then(q(h.nextLabel)),
    });
  }

  return steps.sort((a, b) => a.t - b.t);
}
