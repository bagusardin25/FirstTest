import { describe, expect, it } from "vitest";
import {
  buildDetail,
  detectDeadClicks,
  detectHesitations,
  detectRageClicks,
  median,
  pagePath,
  previousWithTesters,
  silentSessions,
  stuckPoints,
} from "@/lib/metrics";
import { sessionSteps } from "@/lib/steps";
import { analyzeSession } from "@/lib/metrics";
import type { EventTarget, Session, TestEvent } from "@/lib/types";
import { sampleRounds, sampleSessions } from "@/mocks/sample-test";

const label: EventTarget = { tag: "span", text: "Today", selector: "header > span", interactive: false };
const btn: EventTarget = { tag: "button", text: "Book", selector: "main > button", interactive: true };
const click = (t: number, target = label, changed = false, x = 100, y = 100): TestEvent => ({
  t,
  type: "click",
  url: "/a",
  x,
  y,
  target,
  changed,
});

describe("rage clicks", () => {
  it("finds 3 clicks within 1 s and 40 px", () => {
    const r = detectRageClicks([click(1000), click(1300, label, false, 105, 102), click(1600)]);
    expect(r).toHaveLength(1);
    expect(r[0].count).toBe(3);
  });
  it("ignores 2 clicks, slow clicks and far-apart clicks", () => {
    expect(detectRageClicks([click(1000), click(1200)])).toHaveLength(0);
    expect(detectRageClicks([click(1000), click(2500), click(4000)])).toHaveLength(0);
    expect(detectRageClicks([click(1000), click(1100, label, false, 300, 300), click(1200, label, false, 600, 600)])).toHaveLength(0);
  });
});

describe("dead clicks", () => {
  it("counts a click on a non-interactive element that changed nothing", () => {
    expect(detectDeadClicks([click(1000)])).toHaveLength(1);
  });
  it("ignores buttons and clicks that changed the page", () => {
    expect(detectDeadClicks([click(1000, btn), click(3000, label, true)])).toHaveLength(0);
  });
  it("counts a burst on the same element once", () => {
    expect(detectDeadClicks([click(1000), click(1400), click(1800)])).toHaveLength(1);
  });
});

describe("hesitations", () => {
  it("flags a gap of 8 s or more", () => {
    const h = detectHesitations([{ t: 0, type: "start", url: "/a" }, click(9000, btn)]);
    expect(h).toHaveLength(1);
    expect(h[0].end - h[0].start).toBe(9000);
  });
  it("ignores the gap right before done", () => {
    const h = detectHesitations([{ t: 0, type: "start", url: "/a" }, click(2000, btn), { t: 15000, type: "done", url: "/b" }]);
    expect(h).toHaveLength(0);
  });
});

describe("pages", () => {
  it("drops query strings but keeps hash routes", () => {
    expect(pagePath("/room/b2?date=today&time=11")).toBe("/room/b2");
    expect(pagePath("/#/signup?ref=x")).toBe("/#/signup");
    expect(pagePath("/about#team")).toBe("/about");
    expect(pagePath("?x=1")).toBe("/");
  });
  it("groups the same dead click on one page across different query strings", () => {
    const mk = (id: string, url: string): Session => ({
      id,
      testId: "t",
      roundNumber: 1,
      device: "mobile",
      startedAt: "2026-12-12T00:00:00Z",
      outcome: "success",
      events: [{ t: 0, type: "start", url }, { ...click(1000), url }, { t: 3000, type: "done", url }],
    });
    const ss = [mk("a", "/room/b2?time=11"), mk("b", "/room/b2?time=15")];
    const dead = stuckPoints(ss, ss.map(analyzeSession)).filter((p) => p.kind === "dead");
    expect(dead).toHaveLength(1);
    expect(dead[0]).toMatchObject({ testers: 2, url: "/room/b2" });
  });
});

describe("median", () => {
  it("handles odd, even and empty lists", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1000, 2000, 3000, 4000])).toBe(2500); // whole ms
    expect(median([])).toBeNull();
  });
});

describe("sample fixture (the numbers shown on the landing page)", () => {
  const { metricsByRound, stuckPoints, fixes } = buildDetail(sampleSessions, sampleRounds);
  const [r1, r2] = metricsByRound;
  it("Round 1: 2 of 5 finished; Round 2: 5 of 5", () => {
    expect([r1.finished, r1.testers, r2.finished, r2.testers]).toEqual([2, 5, 5, 5]);
  });
  it("Round 2 is faster and calmer than Round 1", () => {
    expect(r2.medianTimeMs!).toBeLessThan(r1.medianTimeMs!);
    expect(r2.deadClicksPerTester).toBeLessThan(r1.deadClicksPerTester);
    expect(r2.rageClicksPerTester).toBe(0);
  });
  it("produces stuck points and at most 3 fixes", () => {
    expect(stuckPoints.length).toBeGreaterThan(0);
    expect(fixes.length).toBeGreaterThan(0);
    expect(fixes.length).toBeLessThanOrEqual(3);
  });
  it("ignores sessions still in progress", () => {
    const live: Session = { ...sampleSessions[5], id: "live", outcome: "in_progress", events: [] };
    const again = buildDetail([...sampleSessions, live], sampleRounds).metricsByRound[1];
    expect(again.testers).toBe(5);
  });
});

describe("step list", () => {
  it("folds a rage burst into one step", () => {
    const s: Session = {
      id: "x",
      testId: "t",
      roundNumber: 1,
      device: "desktop",
      startedAt: "2026-12-12T00:00:00Z",
      outcome: "gave_up",
      events: [{ t: 0, type: "start", url: "/a" }, click(1000), click(1300), click(1600), { t: 5000, type: "giveup", url: "/a" }],
    };
    const steps = sessionSteps(s, analyzeSession(s));
    expect(steps.filter((x) => x.kind === "rage")).toHaveLength(1);
    expect(steps.filter((x) => x.kind === "click" || x.kind === "dead")).toHaveLength(0);
  });
});

describe("Bahasa Indonesia", () => {
  it("writes the rule-based fixes in Indonesian when asked", () => {
    const { fixes } = buildDetail(sampleSessions, sampleRounds, "id");
    const dead = fixes.find((f) => f.title === "Buat “Room B2 layout” benar-benar berfungsi");
    expect(dead?.evidence).toBe(
      "1 dari 5 penguji mengklik “Room B2 layout” di /demo-app/room/b2, tapi tidak terjadi apa-apa (1 klik mati).",
    );
    expect(fixes.map((f) => f.source)).toEqual(buildDetail(sampleSessions, sampleRounds).fixes.map((f) => f.source));
  });
  it("labels steps in Indonesian and keeps English as the default", () => {
    const s = sampleSessions[0];
    const en = sessionSteps(s, analyzeSession(s));
    const id = sessionSteps(s, analyzeSession(s), "id");
    expect(id.map((x) => x.t)).toEqual(en.map((x) => x.t));
    expect(en[0].text).toBe("Started on");
    expect(id[0].text).toBe("Mulai di");
    expect(id.find((x) => x.kind === "pause")?.text).toMatch(/^Jeda \d+s$/);
  });
});

describe("“I’m done” before the success page (missed_goal)", () => {
  const mk = (id: string, outcome: Session["outcome"], last: string): Session => ({
    id,
    testId: "t",
    roundNumber: 1,
    device: "desktop",
    startedAt: "2026-12-12T00:00:00Z",
    outcome,
    events: [
      { t: 0, type: "start", url: "/shop" },
      { ...click(1000, btn, true), url: "/shop" },
      { t: 2000, type: "nav", url: last },
      { t: 4000, type: "done", url: last },
    ],
  });
  const ss = [mk("a", "success", "/thanks"), mk("b", "missed_goal", "/cart?step=2"), mk("c", "missed_goal", "/cart")];
  const as = ss.map(analyzeSession);

  it("counts the tester but not as finished", () => {
    const m = buildDetail(ss, [{ number: 1, startedAt: "2026-12-12T00:00:00Z" }]).metricsByRound[0];
    expect([m.testers, m.finished, m.missedGoal, m.gaveUp]).toEqual([3, 1, 2, 0]);
    expect(m.successRate).toBeCloseTo(1 / 3);
  });
  it("shows where they thought the task ended, and turns it into a fix", () => {
    const missed = stuckPoints(ss, as).filter((p) => p.kind === "missed_goal");
    expect(missed).toEqual([expect.objectContaining({ url: "/cart", testers: 2 })]);
    const { fixes } = buildDetail(ss, [{ number: 1, startedAt: "2026-12-12T00:00:00Z" }]);
    expect(fixes[0].evidence).toBe("2 of 3 testers pressed “I’m done” on /cart without reaching your success page.");
    const id = buildDetail(ss, [{ number: 1, startedAt: "2026-12-12T00:00:00Z" }], "id").fixes[0];
    expect(id.evidence).toBe("2 dari 3 penguji menekan “Selesai” di /cart tanpa sampai ke halaman suksesmu.");
  });
  it("names the last step for what it was", () => {
    const steps = sessionSteps(ss[1], as[1]);
    expect(steps.at(-1)).toMatchObject({ kind: "done", text: "Pressed “I’m done” before the success page" });
    expect(sessionSteps(ss[0], as[0]).at(-1)?.text).toBe("Finished the task");
  });
});

describe("a prototype that never loaded the script (silent sessions)", () => {
  const now = Date.parse("2026-12-12T10:10:00Z");
  const s = (id: string, startedAt: string, outcome: Session["outcome"], events: TestEvent[] = []): Session => ({
    id,
    testId: "t",
    roundNumber: 1,
    device: "desktop",
    startedAt,
    outcome,
    events,
  });
  it("counts testers who opened the link but sent nothing back", () => {
    const round = [s("a", "2026-12-12T10:00:00Z", "in_progress"), s("b", "2026-12-12T10:01:00Z", "abandoned")];
    expect(silentSessions(round, now)).toBe(2);
  });
  it("waits for a session that only just started", () => {
    expect(silentSessions([s("a", "2026-12-12T10:09:30Z", "in_progress")], now)).toBe(0);
  });
  it("stays quiet once anyone in the round was recorded", () => {
    const round = [s("a", "2026-12-12T10:00:00Z", "in_progress"), s("b", "2026-12-12T10:00:00Z", "success", [{ t: 0, type: "start", url: "/" }])];
    expect(silentSessions(round, now)).toBe(0);
  });
});

describe("clicks inside a rich-text editor", () => {
  const editor: EventTarget = { tag: "editor", text: "Notes", selector: "main > div", interactive: true };
  it("selecting text with a triple-click is not rage, and placing the cursor is not a dead click", () => {
    const burst = [click(1000, editor), click(1200, editor), click(1400, editor)];
    expect(detectRageClicks(burst)).toHaveLength(0);
    expect(detectDeadClicks(burst)).toHaveLength(0);
  });
});

describe("a missed_goal session saved before the fix (ended with a giveup event)", () => {
  const legacy: Session = {
    id: "old",
    testId: "t",
    roundNumber: 7,
    device: "mobile",
    startedAt: "2026-12-12T19:07:55Z",
    outcome: "missed_goal",
    events: [
      { t: 0, type: "start", url: "/new" },
      { ...click(260100, btn, true), url: "/new" },
      { t: 318600, type: "giveup", url: "/new" },
    ],
  };
  it("reads its last step as “I’m done”, not as giving up", () => {
    const a = analyzeSession(legacy);
    expect(sessionSteps(legacy, a).at(-1)).toMatchObject({ kind: "done", text: "Pressed “I’m done” before the success page" });
    // the wait on the finish line before pressing "I'm done" is not a hesitation
    expect(a.hesitations.map((h) => h.nextLabel)).not.toContain("gave up");
  });
});

describe("which round a round is compared with", () => {
  const m = (roundNumber: number, testers: number) => ({ ...buildDetail([], []).metricsByRound[0], roundNumber, testers }) as never;
  it("skips a round nobody tested", () => {
    const rounds = [m(5, 4), m(6, 0), m(7, 3)];
    expect(previousWithTesters(rounds, 7)?.roundNumber).toBe(5);
    expect(previousWithTesters(rounds, 5)).toBeUndefined();
  });
});
