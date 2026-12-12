// API client. Function names and shapes match BRIEF.md §3 exactly, so P7 only
// flips NEXT_PUBLIC_USE_MOCK to "false". In mock mode, tests you create live in
// localStorage so the create → dashboard flow works without a backend.

import { sampleDetail } from "./sample-view";
import type { Lang } from "./i18n";
import { buildDetail } from "./metrics";
import { iterationMarkdown } from "./report";
import { parseNewRound } from "./server/validate";
import type {
  CreateTestInput,
  CreateTestResult,
  PublicTest,
  Round,
  Session,
  StartSessionResult,
  Test,
  TestDetail,
  TestEvent,
} from "./types";
import {
  SAMPLE_OWNER_KEY,
  SAMPLE_TEST_ID,
  sampleRounds,
  sampleSessions,
  sampleTest,
} from "@/mocks/sample-test";
import { localizeSample } from "@/mocks/sample-i18n";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function origin() {
  return typeof window === "undefined" ? "" : window.location.origin;
}

export function links(testId: string, ownerKey: string) {
  const o = origin();
  return {
    snippet: `<script src="${o}/t.js" data-firsttest="${testId}" defer></script>`,
    testerLink: `${o}/go/${testId}`,
    dashboardLink: `${o}/d/${testId}?key=${ownerKey}`,
  };
}

// ── mock store ──────────────────────────────────────────────
interface StoredTest {
  test: Test;
  ownerKey: string;
  rounds: Round[];
  sessions: Session[];
}
const STORE_KEY = "firsttest.mock.v1";

function readStore(): Record<string, StoredTest> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function writeStore(s: Record<string, StoredTest>) {
  window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
}
// The sample test keeps its fixture sessions in code; storage only holds what
// this browser added on top (new rounds, sessions from "Be a tester").
function sampleStored(): StoredTest {
  const extra = readStore()[SAMPLE_TEST_ID];
  return {
    test: { ...sampleTest, currentRound: extra?.test.currentRound ?? sampleTest.currentRound },
    ownerKey: SAMPLE_OWNER_KEY,
    rounds: extra?.rounds ?? sampleRounds,
    sessions: [...sampleSessions, ...(extra?.sessions ?? [])],
  };
}
/** Sessions this browser stored for a test (for the sample: only the added ones). */
function storedOwnSessions(id: string): Session[] {
  return readStore()[id]?.sessions ?? [];
}
function writeOwnSessions(id: string, sessions: Session[]) {
  const s = getStored(id);
  if (!s) return;
  const store = readStore();
  store[id] = { ...s, sessions };
  writeStore(store);
}
function updateSession(sessionId: string, fn: (s: Session) => Session) {
  const store = readStore();
  for (const id of Object.keys(store)) {
    const own = store[id].sessions ?? [];
    if (own.some((s) => s.id === sessionId)) {
      writeOwnSessions(id, own.map((s) => (s.id === sessionId ? fn(s) : s)));
      return;
    }
  }
}
function getStored(id: string): StoredTest | undefined {
  if (id === SAMPLE_TEST_ID) return sampleStored();
  return readStore()[id];
}
const randomId = (n: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)))
    .map((b) => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32])
    .join("");

function toDetail(s: StoredTest): TestDetail {
  return { test: s.test, rounds: s.rounds, sessions: s.sessions, ...buildDetail(s.sessions, s.rounds) };
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = (await res.json()).error ?? msg;
    } catch {}
    throw new ApiError(msg, res.status);
  }
  const ct = res.headers.get("content-type") ?? "";
  return (ct.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}

// ── endpoints ───────────────────────────────────────────────

/** POST /api/tests */
export async function createTest(input: CreateTestInput): Promise<CreateTestResult> {
  if (!USE_MOCK) return http("/api/tests", { method: "POST", body: JSON.stringify(input) });
  await wait(450);
  const id = randomId(8);
  const ownerKey = randomId(16);
  const test: Test = {
    id,
    ...input,
    successUrlContains: input.successUrlContains || undefined,
    createdAt: new Date().toISOString(),
    currentRound: 1,
  };
  const store = readStore();
  store[id] = { test, ownerKey, rounds: [{ number: 1, startedAt: test.createdAt }], sessions: [] };
  writeStore(store);
  return { test, ownerKey, ...links(id, ownerKey) };
}

/** GET /api/tests/:id?key= */
export async function getTest(id: string, key: string, you?: string): Promise<TestDetail> {
  if (!USE_MOCK)
    return http(`/api/tests/${id}?key=${encodeURIComponent(key)}${you ? `&you=${encodeURIComponent(you)}` : ""}`);
  await wait(500);
  const s = getStored(id);
  if (!s) throw new ApiError("Test not found", 404);
  if (s.ownerKey !== key) throw new ApiError("The private key in this dashboard link is missing or wrong.", 403);
  if (id === SAMPLE_TEST_ID) return sampleDetail(s.test, s.rounds, s.sessions, you);
  return toDetail(s);
}

/** POST /api/tests/:id/rounds?key= — `changes` holds only the test fields the builder edited */
export async function startRound(
  id: string,
  key: string,
  changeNote: string,
  changes: { task?: string; successUrlContains?: string } = {},
): Promise<Round> {
  if (!USE_MOCK)
    return http(`/api/tests/${id}/rounds?key=${encodeURIComponent(key)}`, {
      method: "POST",
      body: JSON.stringify({ changeNote, ...changes }),
    });
  await wait(350);
  const s = getStored(id);
  if (!s) throw new ApiError("Test not found", 404);
  if (s.ownerKey !== key) throw new ApiError("Missing private key", 403);
  const edit = parseNewRound({ changeNote, ...changes }, s.test);
  const round: Round = {
    number: s.test.currentRound + 1,
    changeNote: edit.changeNote,
    startedAt: new Date().toISOString(),
  };
  const store = readStore();
  store[id] = {
    ...s,
    test: {
      ...s.test,
      currentRound: round.number,
      ...(edit.task ? { task: edit.task } : {}),
      ...(edit.successUrlContains !== undefined ? { successUrlContains: edit.successUrlContains ?? undefined } : {}),
    },
    rounds: [...s.rounds, round],
    // the sample's fixture sessions stay in code; only keep what this browser added
    sessions: storedOwnSessions(id),
  };
  writeStore(store);
  return round;
}

/** GET /api/tests/:id/report?key= */
export async function getReport(id: string, key: string): Promise<string> {
  if (!USE_MOCK) return http(`/api/tests/${id}/report?key=${encodeURIComponent(key)}`);
  return iterationMarkdown(await getTest(id, key));
}

/** GET /api/public/tests/:id?lang= (lang only changes the sample test's text) */
export async function getPublicTest(id: string, lang: Lang = "en"): Promise<PublicTest> {
  if (!USE_MOCK) return http(`/api/public/tests/${id}?lang=${lang}`);
  await wait(300);
  const s = getStored(id);
  if (!s) throw new ApiError("Test not found", 404);
  const { name, builderName, task, prototypeUrl, successUrlContains, isSample } = s.test;
  const test = { id, name, builderName, task, prototypeUrl, successUrlContains, isSample };
  return isSample ? localizeSample(test, lang) : test;
}

/** POST /api/sessions */
export async function startSession(
  testId: string,
  testerName: string | undefined,
  device: Session["device"],
): Promise<StartSessionResult> {
  if (!USE_MOCK)
    return http("/api/sessions", {
      method: "POST",
      body: JSON.stringify({ testId, testerName, device }),
    });
  await wait(300);
  const s = getStored(testId);
  if (!s) throw new ApiError("Test not found", 404);
  const sessionId = randomId(12);
  writeOwnSessions(testId, [
    ...storedOwnSessions(testId),
    {
      id: sessionId,
      testId,
      roundNumber: s.test.currentRound,
      testerName,
      device,
      startedAt: new Date().toISOString(),
      outcome: "in_progress",
      events: [],
    },
  ]);
  const sep = s.test.prototypeUrl.includes("?") ? "&" : "?";
  return { sessionId, startUrl: `${s.test.prototypeUrl}${sep}ft=${sessionId}` };
}

/** POST /api/sessions/:id/events — appends a batch from the recorder */
export async function sendEvents(sessionId: string, events: TestEvent[]): Promise<{ ok: true }> {
  if (!USE_MOCK)
    return http(`/api/sessions/${sessionId}/events`, { method: "POST", body: JSON.stringify({ events }) });
  updateSession(sessionId, (s) => ({ ...s, events: [...s.events, ...events] }));
  return { ok: true };
}

/** POST /api/sessions/:id/end */
export async function endSession(
  sessionId: string,
  body: { outcome?: Session["outcome"]; easeScore?: number; comment?: string },
): Promise<{ ok: true }> {
  if (!USE_MOCK)
    return http(`/api/sessions/${sessionId}/end`, { method: "POST", body: JSON.stringify(body) });
  await wait(300);
  updateSession(sessionId, (s) => ({
    ...s,
    outcome: body.outcome ?? s.outcome,
    easeScore: (body.easeScore as Session["easeScore"]) ?? s.easeScore,
    comment: body.comment ?? s.comment,
    endedAt: s.endedAt ?? new Date().toISOString(),
  }));
  return { ok: true };
}

export function resetSampleRounds() {
  const store = readStore();
  delete store[SAMPLE_TEST_ID];
  writeStore(store);
}
