import { describe, expect, it } from "vitest";
import { detectRageClicks } from "@/lib/metrics";
import { parseCreateTest, parseEvents } from "@/lib/server/validate";
import type { TestEvent } from "@/lib/types";
import { redactUrl, withScheme } from "@/lib/url";

describe("page addresses are saved without query values", () => {
  it("keeps only the names of query parameters", () => {
    expect(redactUrl("/d/apk9a8q4?key=5q6sbvks")).toBe("/d/apk9a8q4?key");
    expect(redactUrl("/search?q=my+name&page=2&q=again")).toBe("/search?q&page");
    expect(redactUrl("/demo-app")).toBe("/demo-app");
  });
  it("keeps hash routes but drops other hashes (they can hold tokens)", () => {
    expect(redactUrl("/app#/settings?tab=billing")).toBe("/app#/settings?tab");
    expect(redactUrl("/callback#access_token=abc")).toBe("/callback");
  });
  it("is applied by the API too, whatever the snippet sends", () => {
    const [e] = parseEvents({ events: [{ t: 5, type: "nav", url: "/d/x?key=secret" }] });
    expect(e.url).toBe("/d/x?key");
  });
});

describe("prototype link without https://", () => {
  it("gets https:// added", () => {
    expect(withScheme("brewlist.vercel.app")).toBe("https://brewlist.vercel.app");
    expect(withScheme(" http://localhost:5173/index.html ")).toBe("http://localhost:5173/index.html");
    expect(withScheme("localhost:5173/index.html")).toBe("https://localhost:5173/index.html");
    expect(parseCreateTest({ name: "Brewlist", prototypeUrl: "brewlist.vercel.app", task: "Join the waitlist." }).prototypeUrl).toBe(
      "https://brewlist.vercel.app",
    );
  });
  it("still refuses other schemes", () => {
    expect(() => parseCreateTest({ name: "X1", prototypeUrl: "javascript:alert(1)", task: "Join the waitlist." })).toThrow();
  });
});

describe("rage clicks", () => {
  const click = (t: number, tag: string): TestEvent => ({
    t,
    type: "click",
    url: "/new",
    x: 100,
    y: 200,
    target: { tag, text: "Prototype link", selector: tag, interactive: true },
    changed: false,
  });
  it("a triple-click that selects text in a field is not rage", () => {
    expect(detectRageClicks([click(0, "input"), click(80, "input"), click(160, "input")])).toHaveLength(0);
  });
  it("three fast clicks on a button still are", () => {
    expect(detectRageClicks([click(0, "button"), click(200, "button"), click(400, "button")])).toHaveLength(1);
  });
});
