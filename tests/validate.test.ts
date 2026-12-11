import { describe, expect, it } from "vitest";
import { BadRequest, parseCreateTest, parseEnd, parseEvents } from "@/lib/server/validate";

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
});
