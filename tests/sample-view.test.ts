import { describe, expect, it } from "vitest";
import { buildDetail } from "@/lib/metrics";
import { sampleDetail, VISITOR_LIMIT } from "@/lib/sample-view";
import type { Session } from "@/lib/types";
import { sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";

const NOW = Date.parse("2026-12-12T12:00:00Z");
const visitor = (id: string, minutesAgo: number, outcome: Session["outcome"] = "gave_up"): Session => ({
  ...sampleSessions[0],
  id,
  roundNumber: 2,
  isSample: undefined,
  testerName: `Name ${id}`,
  comment: `Comment ${id}`,
  outcome,
  startedAt: new Date(NOW - minutesAgo * 60_000).toISOString(),
});

describe("public sample view", () => {
  const visitors = [visitor("v1", 5), visitor("v2", 10, "success"), visitor("stale", 120, "in_progress"), visitor("fresh", 3, "in_progress")];
  const d = sampleDetail(sampleTest, sampleRounds, [...sampleSessions, ...visitors], "v2", NOW);

  it("keeps the fixture story: visitors do not change the numbers", () => {
    expect(d.metricsByRound).toEqual(buildDetail(sampleSessions, sampleRounds).metricsByRound);
    expect(d.sessions).toHaveLength(10);
  });
  it("lists your session first with its name, and hides other visitors' names and comments", () => {
    const [first, ...rest] = d.visitors!.sessions;
    expect(first).toMatchObject({ id: "v2", testerName: "Name v2", comment: "Comment v2" });
    expect(rest.every((s) => s.testerName === undefined && s.comment === undefined)).toBe(true);
    // their real ids are not sent, so ?you=<someone else's id> cannot be used to unmask them
    expect(rest.map((s) => s.id).some((id) => ["v1", "fresh"].includes(id))).toBe(false);
    expect(d.visitors!.you).toBe("v2");
  });
  it("drops abandoned sessions after an hour but keeps fresh ones", () => {
    const ids = d.visitors!.sessions.map((s) => s.id);
    expect(d.visitors!.total).toBe(3); // v1, v2 (yours), fresh — not the stale one
    expect(ids).toHaveLength(3);
  });
  it("shows at most the latest few visitors plus yours", () => {
    const many = Array.from({ length: 30 }, (_, i) => visitor(`m${i}`, i + 1));
    const view = sampleDetail(sampleTest, sampleRounds, [...sampleSessions, ...many], undefined, NOW);
    expect(view.visitors!.sessions).toHaveLength(VISITOR_LIMIT);
    expect(view.visitors!.sessions[0].startedAt).toBe(many[0].startedAt);
    expect(view.visitors!.total).toBe(30);
  });
});
