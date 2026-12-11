// Pure analysis functions. Used by the mock layer now and the API routes later,
// so the numbers a judge sees always come from the same rules.
import type {
  Fix,
  Hesitation,
  RageCluster,
  Round,
  RoundMetrics,
  Session,
  SessionAnalysis,
  StuckPoint,
  TestEvent,
} from "./types";

export const RAGE_WINDOW_MS = 1000;
export const RAGE_MIN_CLICKS = 3;
export const RAGE_RADIUS_PX = 40;
export const HESITATION_MS = 8000;

const labelOf = (e: TestEvent) =>
  e.target?.text?.trim() || e.target?.selector || e.target?.tag || "page";

const TEXT_FIELDS = new Set(["input", "textarea", "select"]);

/** ≥3 clicks within 1 s inside a 40 px radius of the first click.
 *  Clicks in text fields are left out: a triple-click there selects text, it is not frustration. */
export function detectRageClicks(events: TestEvent[]): RageCluster[] {
  const clicks = events.filter((e) => e.type === "click" && !TEXT_FIELDS.has(e.target?.tag ?? ""));
  const clusters: RageCluster[] = [];
  let i = 0;
  while (i < clicks.length) {
    const first = clicks[i];
    let j = i + 1;
    while (
      j < clicks.length &&
      clicks[j].t - first.t <= RAGE_WINDOW_MS &&
      Math.hypot((clicks[j].x ?? 0) - (first.x ?? 0), (clicks[j].y ?? 0) - (first.y ?? 0)) <=
        RAGE_RADIUS_PX
    ) {
      j++;
    }
    const count = j - i;
    if (count >= RAGE_MIN_CLICKS) {
      clusters.push({
        t: first.t,
        count,
        label: labelOf(first),
        selector: first.target?.selector ?? "",
        url: first.url,
      });
      i = j;
    } else {
      i++;
    }
  }
  return clusters;
}

/** A click on something that isn't interactive and changed nothing within 1 s.
 *  Repeated clicks on the same element inside one rage burst count once. */
export function detectDeadClicks(events: TestEvent[]): TestEvent[] {
  const dead: TestEvent[] = [];
  let last: TestEvent | undefined;
  for (const e of events) {
    if (e.type !== "click") continue;
    const isDead = e.target ? !e.target.interactive && !e.changed : !e.changed;
    if (!isDead) continue;
    const sameBurst =
      last &&
      last.target?.selector === e.target?.selector &&
      e.t - last.t <= RAGE_WINDOW_MS;
    if (!sameBurst) dead.push(e);
    last = e;
  }
  return dead;
}

/** Any gap of 8 s or more between two consecutive events (except right before "done"). */
export function detectHesitations(events: TestEvent[]): Hesitation[] {
  const sorted = [...events].sort((a, b) => a.t - b.t);
  const out: Hesitation[] = [];
  for (let k = 1; k < sorted.length; k++) {
    const gap = sorted[k].t - sorted[k - 1].t;
    // Time spent on the finish line before pressing "I'm done" is not hesitation.
    if (sorted[k].type === "done") continue;
    if (gap >= HESITATION_MS) {
      const next = sorted[k];
      out.push({
        start: sorted[k - 1].t,
        end: next.t,
        nextLabel:
          next.type === "click"
            ? labelOf(next)
            : next.type === "giveup"
              ? "gave up"
              : next.type === "done"
                ? "said done"
                : next.url,
        url: sorted[k - 1].url,
      });
    }
  }
  return out;
}

export function sessionDuration(s: Session): number {
  if (s.startedAt && s.endedAt) {
    return Math.max(0, new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime());
  }
  const lastT = s.events.reduce((m, e) => Math.max(m, e.t), 0);
  return lastT;
}

export function analyzeSession(s: Session): SessionAnalysis {
  return {
    sessionId: s.id,
    durationMs: sessionDuration(s),
    clicks: s.events.filter((e) => e.type === "click").length,
    rageClicks: detectRageClicks(s.events),
    deadClicks: detectDeadClicks(s.events),
    hesitations: detectHesitations(s.events),
  };
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : Math.round((v[mid - 1] + v[mid]) / 2);
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function roundMetrics(
  roundNumber: number,
  sessions: Session[],
  analyses: SessionAnalysis[],
): RoundMetrics {
  const own = sessions.filter((s) => s.roundNumber === roundNumber && s.outcome !== "in_progress");
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));
  const finished = own.filter((s) => s.outcome === "success");
  const ratings = own.map((s) => s.easeScore).filter((x): x is 1 | 2 | 3 | 4 | 5 => !!x);
  const sum = (f: (a: SessionAnalysis) => number) =>
    own.reduce((acc, s) => acc + (byId.get(s.id) ? f(byId.get(s.id)!) : 0), 0);
  const n = own.length || 1;
  return {
    roundNumber,
    testers: own.length,
    finished: finished.length,
    gaveUp: own.filter((s) => s.outcome === "gave_up").length,
    successRate: own.length ? finished.length / own.length : 0,
    medianTimeMs: median(finished.map((s) => byId.get(s.id)?.durationMs ?? sessionDuration(s))),
    rageClicksPerTester: round1(sum((a) => a.rageClicks.length) / n),
    deadClicksPerTester: round1(sum((a) => a.deadClicks.length) / n),
    hesitationsPerTester: round1(sum((a) => a.hesitations.length) / n),
    avgEase: ratings.length ? round1(ratings.reduce((a, b) => a + b, 0) / ratings.length) : null,
  };
}

/** The page a URL belongs to: query strings dropped (one page, many dates/ids), hash routes (#/…) kept. */
export function pagePath(url: string): string {
  const hashAt = url.indexOf("#");
  const hash = hashAt >= 0 ? url.slice(hashAt + 1) : "";
  const path = (hashAt >= 0 ? url.slice(0, hashAt) : url).split("?")[0] || "/";
  return hash.startsWith("/") ? `${path}#${hash.split("?")[0]}` : path;
}

/** Group problems by element + kind + page, per round, ranked by how many testers hit them. */
export function stuckPoints(sessions: Session[], analyses: SessionAnalysis[]): StuckPoint[] {
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));
  type Acc = StuckPoint & { testerSet: Set<string>; pauses: number[] };
  const acc = new Map<string, Acc>();
  const add = (
    s: Session,
    kind: StuckPoint["kind"],
    label: string,
    selector: string,
    url: string,
    pause?: number,
  ) => {
    url = pagePath(url);
    const key = `${s.roundNumber}|${kind}|${selector || label}|${url}`;
    const cur =
      acc.get(key) ??
      ({
        roundNumber: s.roundNumber,
        kind,
        label,
        selector,
        url,
        count: 0,
        testers: 0,
        testerSet: new Set<string>(),
        pauses: [],
      } as Acc);
    cur.count++;
    cur.testerSet.add(s.id);
    if (pause !== undefined) cur.pauses.push(pause);
    acc.set(key, cur);
  };

  for (const s of sessions) {
    const a = byId.get(s.id);
    if (!a) continue;
    a.rageClicks.forEach((r) => add(s, "rage", r.label, r.selector, r.url));
    a.deadClicks.forEach((d) =>
      add(s, "dead", d.target?.text || d.target?.selector || "page", d.target?.selector ?? "", d.url),
    );
    a.hesitations
      // a pause that ends in "give up" is already counted by the gave_up entry
      .filter((h) => h.nextLabel !== "gave up")
      .forEach((h) => add(s, "hesitation", h.nextLabel, `pause:${h.nextLabel}`, h.url, h.end - h.start));
    if (s.outcome === "gave_up") {
      const lastUrl = s.events.length ? s.events[s.events.length - 1].url : "/";
      add(s, "gave_up", "Gave up", `gaveup:${lastUrl}`, lastUrl);
    }
  }

  return [...acc.values()]
    .map(({ testerSet, pauses, ...p }) => ({
      ...p,
      testers: testerSet.size,
      medianPauseMs: pauses.length ? (median(pauses) ?? undefined) : undefined,
    }))
    .sort((x, y) => y.roundNumber - x.roundNumber || y.testers - x.testers || y.count - x.count);
}

const secs = (ms?: number) => (ms ? `${Math.round(ms / 1000)} s` : "");

/** Rule-based "Top 3 fixes", built from the stuck points (there is no AI-written version).
 *  A rage burst on an element that is also dead-clicked folds into one "make it work" fix. */
export function heuristicFixes(points: StuckPoint[], metrics: RoundMetrics | undefined): Fix[] {
  if (!metrics) return [];
  const own = points.filter((p) => p.roundNumber === metrics.roundNumber);
  const deadSelectors = new Set(own.filter((p) => p.kind === "dead").map((p) => p.selector));
  const rageBySelector = new Map(own.filter((p) => p.kind === "rage").map((p) => [p.selector, p]));
  const fixes: Fix[] = [];
  for (const p of own) {
    if (fixes.length >= 3) break;
    const who = `${p.testers} of ${metrics.testers} testers`;
    if (p.kind === "dead") {
      const rage = rageBySelector.get(p.selector);
      fixes.push({
        title: `Make “${p.label}” do something`,
        evidence:
          `${who} clicked “${p.label}” on ${p.url} and nothing happened (${p.count} dead click${p.count === 1 ? "" : "s"})` +
          (rage ? `; ${rage.testers} of them clicked it again and again.` : "."),
        suggestion: `People expect “${p.label}” to be clickable. Wire it to the next step, or restyle it so it no longer looks like a control.`,
        source: "heuristic",
      });
    } else if (p.kind === "rage") {
      if (deadSelectors.has(p.selector)) continue;
      fixes.push({
        title: `Give instant feedback on “${p.label}”`,
        evidence: `${who} clicked “${p.label}” again and again (${p.count} rage-click bursts) on ${p.url}.`,
        suggestion: `Show a pressed or loading state within 100 ms and say what happens next, so people don’t click again.`,
        source: "heuristic",
      });
    } else if (p.kind === "hesitation") {
      fixes.push({
        title: `Make “${p.label}” easier to find`,
        evidence: `${who} paused ${secs(p.medianPauseMs)} (median) on ${p.url} before “${p.label}”.`,
        suggestion: `Put “${p.label}” where people look first, and label it with the words the task uses.`,
        source: "heuristic",
      });
    } else if (p.kind === "gave_up") {
      fixes.push({
        title: `Unblock the page where people quit`,
        evidence: `${who} gave up while on ${p.url}.`,
        suggestion: `Read their comments and look at their last clicks on that page. Remove or explain the step that stops them.`,
        source: "heuristic",
      });
    }
  }
  return fixes;
}

export function buildDetail(
  sessions: Session[],
  rounds: Round[],
): {
  analyses: SessionAnalysis[];
  metricsByRound: RoundMetrics[];
  stuckPoints: StuckPoint[];
  fixes: Fix[];
} {
  const analyses = sessions.map(analyzeSession);
  const metricsByRound = rounds.map((r) => roundMetrics(r.number, sessions, analyses));
  const points = stuckPoints(sessions, analyses);
  const latestWithData =
    [...metricsByRound].reverse().find((m) => m.testers > 0) ?? metricsByRound[0];
  return {
    analyses,
    metricsByRound,
    stuckPoints: points,
    fixes: heuristicFixes(points, latestWithData),
  };
}
