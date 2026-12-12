// The recorder runs in the browser; a stand-in window is enough for its session logic.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function fakeWindow(href: string) {
  const store = new Map<string, string>();
  const w = {
    location: new URL(href),
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  };
  vi.stubGlobal("window", w);
  return { go: (to: string) => (w.location = new URL(to, w.location.href)) };
}

async function recorder() {
  vi.resetModules();
  return import("@/lib/recorder");
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("“I’m done”", () => {
  it("is a success without a success page, or on it", async () => {
    const nav = fakeWindow("https://shop.test/cart");
    const rec = await recorder();
    expect(rec.doneOutcome(undefined)).toBe("success");
    expect(rec.doneOutcome("/thanks")).toBe("missed_goal");
    nav.go("/thanks?order=7");
    expect(rec.doneOutcome("/thanks")).toBe("success");
  });
  it("matches a query marker before values are redacted", async () => {
    fakeWindow("https://firsttest.test/d/abc?key=k&created=1&ft=s1");
    const rec = await recorder();
    expect(rec.onSuccessPage("created=1")).toBe(true);
  });
});

describe("pages that host any test (StudyNook)", () => {
  it("takes the test from the tester link and drops our params from recorded URLs", async () => {
    fakeWindow("https://firsttest.test/demo-app?ft=s1&ftl=id&ftt=newtest");
    const rec = await recorder();
    expect(rec.init(rec.ANY_TEST)).toBe(true);
    expect(rec.getSnapshot()).toMatchObject({ testId: "newtest", lang: "id", anyTest: true, lastUrl: "/demo-app" });
  });
  it("records nothing without a test in the link", async () => {
    fakeWindow("https://firsttest.test/demo-app?ft=s1");
    const rec = await recorder();
    expect(rec.init(rec.ANY_TEST)).toBe(false);
  });
  it("does not pick up a session that started on a page with its own test", async () => {
    const nav = fakeWindow("https://firsttest.test/new?ft=s1");
    let rec = await recorder();
    expect(rec.init("dogfood")).toBe(true);
    nav.go("/demo-app");
    rec = await recorder(); // a new page load
    expect(rec.init(rec.ANY_TEST)).toBe(false);
  });
  it("a page with its own test ignores the link's test id", async () => {
    fakeWindow("https://shop.test/?ft=s1&ftt=other");
    const rec = await recorder();
    expect(rec.init("mine")).toBe(true);
    expect(rec.getSnapshot()?.testId).toBe("mine");
  });
});
