// Shared contract between UI, mock layer, API routes and the t.js snippet.
// Mirrors BRIEF.md §3 (API contract). Change both together.

/**
 * success: reached the success page (or pressed "I'm done" when the test has none).
 * missed_goal: pressed "I'm done" but never reached the test's success page:
 * the tester thought they were done. Counts as not finished.
 */
export type Outcome = "success" | "missed_goal" | "gave_up" | "abandoned" | "in_progress";

export type TestEventType = "start" | "click" | "nav" | "done" | "giveup";

export interface EventTarget {
  /** lowercase tag name, e.g. "button" */
  tag: string;
  /** visible text, trimmed and cut to 40 chars; never an input value */
  text: string;
  /** short CSS-ish path used to group clicks on the same element */
  selector: string;
  /** true when the element is a link, button, input, [role=button] or has a click handler/pointer cursor */
  interactive: boolean;
}

export interface TestEvent {
  /** ms since the session started */
  t: number;
  type: TestEventType;
  /** pathname (+ query keys, values removed) of the page when the event happened */
  url: string;
  x?: number;
  y?: number;
  target?: EventTarget;
  /** for clicks: did the DOM or URL change within 1 s after the click? */
  changed?: boolean;
}

export interface Test {
  id: string;
  name: string;
  builderName: string;
  prototypeUrl: string;
  task: string;
  /** auto-success when the tester reaches a URL containing this string */
  successUrlContains?: string;
  createdAt: string;
  currentRound: number;
  /** true for the public demo test and anything served from fixtures */
  isSample?: boolean;
}

export interface Round {
  number: number;
  /** what the builder changed before starting this round (empty for round 1) */
  changeNote?: string;
  startedAt: string;
}

export interface Session {
  id: string;
  testId: string;
  roundNumber: number;
  testerName?: string;
  device: "desktop" | "mobile";
  startedAt: string;
  endedAt?: string;
  outcome: Outcome;
  easeScore?: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  events: TestEvent[];
  /** fixture session from the sample test, not a real tester */
  isSample?: boolean;
}

export interface RageCluster {
  t: number;
  count: number;
  label: string;
  selector: string;
  url: string;
}

export interface Hesitation {
  start: number;
  end: number;
  /** what the tester did right after the pause */
  nextLabel: string;
  url: string;
}

export interface SessionAnalysis {
  sessionId: string;
  durationMs: number;
  clicks: number;
  rageClicks: RageCluster[];
  deadClicks: TestEvent[];
  hesitations: Hesitation[];
}

export interface RoundMetrics {
  roundNumber: number;
  testers: number;
  finished: number;
  gaveUp: number;
  /** pressed "I'm done" without reaching the success page */
  missedGoal: number;
  /** 0..1 */
  successRate: number;
  /** median time of successful sessions, ms; null when nobody finished */
  medianTimeMs: number | null;
  rageClicksPerTester: number;
  deadClicksPerTester: number;
  hesitationsPerTester: number;
  /** null when nobody rated */
  avgEase: number | null;
}

export type StuckKind = "rage" | "dead" | "hesitation" | "gave_up" | "missed_goal";

export interface StuckPoint {
  roundNumber: number;
  kind: StuckKind;
  label: string;
  selector: string;
  url: string;
  /** number of events/clusters */
  count: number;
  /** how many distinct testers hit it */
  testers: number;
  /** for hesitation: median pause in ms */
  medianPauseMs?: number;
}

export interface Fix {
  title: string;
  evidence: string;
  suggestion: string;
  source: "ai" | "heuristic";
}

export interface TestDetail {
  test: Test;
  rounds: Round[];
  sessions: Session[];
  analyses: SessionAnalysis[];
  metricsByRound: RoundMetrics[];
  stuckPoints: StuckPoint[];
  fixes: Fix[];
  /** Public sample only: sessions from visitors, listed apart and not counted in the numbers above. */
  visitors?: {
    sessions: Session[];
    analyses: SessionAnalysis[];
    /** all visitor sessions kept (the list shows the latest few) */
    total: number;
    /** the viewer's own session id, when it is in the list */
    you?: string;
  };
}

export interface CreateTestInput {
  name: string;
  builderName: string;
  prototypeUrl: string;
  task: string;
  successUrlContains?: string;
}

export interface CreateTestResult {
  test: Test;
  ownerKey: string;
  snippet: string;
  testerLink: string;
  dashboardLink: string;
}

export interface PublicTest {
  id: string;
  name: string;
  builderName: string;
  task: string;
  prototypeUrl: string;
  /** not secret: the recorder needs it to auto-detect success */
  successUrlContains?: string;
  isSample?: boolean;
}

export interface StartSessionResult {
  sessionId: string;
  startUrl: string;
}
