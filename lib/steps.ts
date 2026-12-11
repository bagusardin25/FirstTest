// Turns a session's raw events into a readable step list for the expandable
// tester row. Pure, so it can be unit-tested with the detectors.
import { RAGE_WINDOW_MS } from "./metrics";
import type { Session, SessionAnalysis } from "./types";

export type StepKind = "start" | "click" | "dead" | "rage" | "pause" | "nav" | "done" | "giveup";

export interface Step {
  t: number;
  kind: StepKind;
  text: string;
  detail?: string;
}

const q = (s?: string) => `“${s ?? "?"}”`;

export function sessionSteps(session: Session, analysis: SessionAnalysis): Step[] {
  const events = [...session.events].sort((a, b) => a.t - b.t);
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
    if (e.type === "start") steps.push({ t: e.t, kind: "start", text: "Started on", detail: e.url });
    else if (e.type === "nav") steps.push({ t: e.t, kind: "nav", text: "Opened", detail: e.url });
    else if (e.type === "done") steps.push({ t: e.t, kind: "done", text: "Finished the task", detail: e.url });
    else if (e.type === "giveup") steps.push({ t: e.t, kind: "giveup", text: "Gave up", detail: e.url });
    else if (e.type === "click") {
      const rage = rageAt.get(e.t);
      if (rage) {
        steps.push({
          t: e.t,
          kind: "rage",
          text: `Clicked ${q(rage.label)} ${rage.count}× in a row`,
          detail: deadTimes.has(e.t) ? "nothing happened" : "rage clicks",
        });
      } else if (deadTimes.has(e.t)) {
        steps.push({ t: e.t, kind: "dead", text: `Clicked ${q(e.target?.text)}`, detail: "nothing happened" });
      } else {
        steps.push({ t: e.t, kind: "click", text: `Clicked ${q(e.target?.text)}` });
      }
    }
  }

  for (const h of analysis.hesitations) {
    steps.push({
      t: h.start + 1, // right after the event the pause follows
      kind: "pause",
      text: `Paused ${Math.round((h.end - h.start) / 1000)}s`,
      detail: h.nextLabel === "gave up" ? "then gave up" : `then ${q(h.nextLabel)}`,
    });
  }

  return steps.sort((a, b) => a.t - b.t);
}
