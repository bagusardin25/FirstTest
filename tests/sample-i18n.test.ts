import { describe, expect, it } from "vitest";
import { buildDetail } from "@/lib/metrics";
import { localizeSample } from "@/mocks/sample-i18n";
import { sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";

describe("the sample test in Indonesian", () => {
  it("translates the task, change note and comments", () => {
    const t = localizeSample(sampleTest, "id");
    expect(t.task).toBe("Pesan ruang belajar untuk besok jam 3 sore.");
    expect(t.successUrlContains).toBe(sampleTest.successUrlContains); // rules untouched
    expect(localizeSample(sampleRounds, "id")[1].changeNote).toMatch(/^Label “Hari ini” diubah/);
    const comments = localizeSample(sampleSessions, "id").map((s) => s.comment).filter(Boolean);
    expect(comments).toContain("Aku tidak menemukan tempat untuk mengganti harinya.");
    // every fixture comment has a translation
    expect(comments).toHaveLength(sampleSessions.filter((s) => s.comment).length);
    expect(comments.filter((c) => /[a-z]/.test(c!) && /\b(the|I|nice)\b/.test(c!))).toEqual([]);
  });
  it("translates click labels but leaves URLs, selectors and names alone", () => {
    const d = localizeSample(buildDetail(sampleSessions, sampleRounds), "id");
    const labels = d.stuckPoints.map((p) => p.label);
    expect(labels).toContain("Hari ini");
    expect(labels).not.toContain("Today");
    expect(d.stuckPoints.every((p) => p.url.startsWith("/demo-app"))).toBe(true);
    expect(localizeSample(sampleSessions, "id")[0].testerName).toBe("Rina");
  });
  it("changes nothing in English", () => {
    expect(localizeSample(sampleTest, "en")).toBe(sampleTest);
  });
});
