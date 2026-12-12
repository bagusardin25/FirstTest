// A tester who comes back to the intro page (/go/[id]) after starting probably never
// saw the task bar: the builder's page may be missing its script tag. The intro page
// remembers the session it just started (this tab, FirstTest's own site), so it can
// offer to end the task there. The feedback page forgets it.

const KEY = "firsttest.started.v1";
/** an older start is not "just came back" any more */
const TTL_MS = 2 * 60 * 60 * 1000;

export interface Started {
  testId: string;
  sessionId: string;
  at: number;
}

export function markStarted(s: Started) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage blocked: no fallback offer, nothing else breaks */
  }
}

export function readStarted(testId: string, now = Date.now()): Started | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Started | null;
    return s && s.testId === testId && now - s.at < TTL_MS ? s : null;
  } catch {
    return null;
  }
}

export function clearStarted() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
