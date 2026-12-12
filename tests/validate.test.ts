import { describe, expect, it } from "vitest";
import { BadRequest, noteWithChanges, parseCreateTest, parseEnd, parseEvents, parseNewRound, taskChange } from "@/lib/server/validate";

describe("parseEvents", () => {
  it("keeps known fields only and trims long text", () => {
    const [e] = parseEvents({
      events: [
        {
          t: 1200.4,
          type: "click",
          url: "/a",
          x: 10,
          y: 20,
          changed: true,
          target: { tag: "button", text: "x".repeat(200), selector: "main > button", interactive: true, value: "secret" },
          extra: "nope",
        },
      ],
    });
    expect(e).toEqual({
      t: 1200,
      type: "click",
      url: "/a",
      x: 10,
      y: 20,
      target: { tag: "button", text: "x".repeat(60), selector: "main > button", interactive: true },
      changed: true,
    });
  });
  it("rejects unknown types, negative times and empty or huge batches", () => {
    expect(() => parseEvents({ events: [{ t: 1, type: "keypress", url: "/" }] })).toThrow(BadRequest);
    expect(() => parseEvents({ events: [{ t: -5, type: "nav", url: "/" }] })).toThrow(BadRequest);
    expect(() => parseEvents({ events: [] })).toThrow(BadRequest);
    expect(() => parseEvents({ events: Array(301).fill({ t: 1, type: "nav", url: "/" }) })).toThrow(BadRequest);
  });
});

describe("parseCreateTest", () => {
  it("accepts a normal test", () => {
    const t = parseCreateTest({ name: "My app", prototypeUrl: "https://my.app", task: "Sign up for the waitlist." });
    expect(t.builderName).toBe("A builder");
  });
  it("rejects non-http links and too-short tasks", () => {
    expect(() => parseCreateTest({ name: "My app", prototypeUrl: "javascript:alert(1)", task: "Sign up for it." })).toThrow(BadRequest);
    expect(() => parseCreateTest({ name: "My app", prototypeUrl: "https://my.app", task: "Sign" })).toThrow(BadRequest);
  });
});

describe("parseEnd", () => {
  it("keeps valid values and drops the rest", () => {
    expect(parseEnd({ outcome: "success", easeScore: 4, comment: " ok " })).toEqual({ outcome: "success", easeScore: 4, comment: "ok" });
    expect(parseEnd({ outcome: "hacked", easeScore: 9 })).toEqual({ outcome: undefined, easeScore: undefined, comment: undefined });
  });
  it("accepts “I’m done” before the success page as its own outcome", () => {
    expect(parseEnd({ outcome: "missed_goal" }).outcome).toBe("missed_goal");
  });
});

describe("parseNewRound", () => {
  const cur = { task: "Create a test for any website and open its dashboard.", successUrlContains: "/d/" };

  it("keeps the note alone when nothing about the test changed", () => {
    expect(parseNewRound({ changeNote: "  Made the form clearer.  " }, cur)).toEqual({ changeNote: "Made the form clearer." });
    expect(parseNewRound({ changeNote: "Made the form clearer.", task: ` ${cur.task} `, successUrlContains: "/d/" }, cur)).toEqual({
      changeNote: "Made the form clearer.",
    });
  });

  it("records a reworded task in the change note", () => {
    const r = parseNewRound({ changeNote: "Testers stay on the success page", task: "Buat tes untuk website apa saja." }, cur);
    expect(r.task).toBe("Buat tes untuk website apa saja.");
    expect(r.changeNote).toBe(
      `Testers stay on the success page. Task wording changed from “${cur.task}” to “Buat tes untuk website apa saja.”.`,
    );
  });

  it("records a new or cleared success page", () => {
    const r = parseNewRound({ changeNote: "Sample link no longer counts.", successUrlContains: "created=1" }, cur);
    expect(r.successUrlContains).toBe("created=1");
    expect(r.changeNote).toBe("Sample link no longer counts. Success page changed from “/d/” to “created=1”.");
    const cleared = parseNewRound({ changeNote: "Testers press done now.", successUrlContains: " " }, cur);
    expect(cleared.successUrlContains).toBeNull();
    expect(cleared.changeNote).toContain("to (none).");
  });

  it("rejects a short note or a bad task", () => {
    expect(() => parseNewRound({ changeNote: "fix" }, cur)).toThrow(BadRequest);
    expect(() => parseNewRound({ changeNote: "Changed the copy.", task: "Go" }, cur)).toThrow(BadRequest);
    expect(() => parseNewRound({ changeNote: "Changed the copy.", task: "x".repeat(170) }, cur)).toThrow(BadRequest);
  });

  it("keeps the note within 500 characters", () => {
    const long = noteWithChanges("a".repeat(600), [taskChange(cur.task, "b".repeat(160))]);
    expect(long.length).toBeLessThanOrEqual(500);
    expect(long.endsWith(`“${"b".repeat(160)}”.`)).toBe(true);
  });
});
