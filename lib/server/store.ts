// Data access for the API routes. Plain SQL over Neon's HTTP driver.
import { createHash, randomBytes } from "node:crypto";
import { buildDetail } from "../metrics";
import { sampleDetail } from "../sample-view";
import type { CreateTestInput, Outcome, PublicTest, Round, Session, Test, TestDetail, TestEvent } from "../types";
import { SAMPLE_OWNER_KEY, SAMPLE_TEST_ID, sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";
import { sql } from "./db";
import { parseNewRound } from "./validate";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
export const randomId = (n: number) =>
  Array.from(randomBytes(n))
    .map((b) => ALPHABET[b % 32])
    .join("");
const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

type Row = Record<string, unknown>;
const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));

function toTest(r: Row): Test {
  return {
    id: r.id as string,
    name: r.name as string,
    builderName: r.builder_name as string,
    prototypeUrl: r.prototype_url as string,
    task: r.task as string,
    successUrlContains: (r.success_url_contains as string | null) ?? undefined,
    createdAt: iso(r.created_at),
    currentRound: r.current_round as number,
    isSample: (r.is_sample as boolean) || undefined,
  };
}
const toRound = (r: Row): Round => ({
  number: r.number as number,
  changeNote: (r.change_note as string | null) ?? undefined,
  startedAt: iso(r.started_at),
});
function toSession(r: Row): Session {
  return {
    id: r.id as string,
    testId: r.test_id as string,
    roundNumber: r.round_number as number,
    testerName: (r.tester_name as string | null) ?? undefined,
    device: r.device as Session["device"],
    startedAt: iso(r.started_at),
    endedAt: r.ended_at ? iso(r.ended_at) : undefined,
    outcome: r.outcome as Outcome,
    easeScore: (r.ease_score as Session["easeScore"] | null) ?? undefined,
    comment: (r.comment as string | null) ?? undefined,
    events: (r.events as TestEvent[]) ?? [],
    isSample: (r.is_sample as boolean) || undefined,
  };
}

// ── sample test (public demo for judges) ─────────────────────────

/** Insert the sample test and its fixture sessions if the database doesn't have them yet. */
export async function ensureSample() {
  const db = sql();
  const found = await db`select 1 from tests where id = ${SAMPLE_TEST_ID}`;
  if (found.length) return;
  await resetSample();
}

/** Put the sample test back to its fixture state (drops sessions recorded on it). */
export async function resetSample() {
  const db = sql();
  const t = sampleTest;
  await db.transaction([
    db`delete from tests where id = ${t.id}`,
    db`insert into tests (id, name, builder_name, prototype_url, task, success_url_contains, owner_key_hash, is_sample, current_round, created_at)
       values (${t.id}, ${t.name}, ${t.builderName}, ${t.prototypeUrl}, ${t.task}, ${t.successUrlContains ?? null},
               ${hashKey(SAMPLE_OWNER_KEY)}, true, ${t.currentRound}, ${t.createdAt})`,
    ...sampleRounds.map(
      (r) =>
        db`insert into rounds (test_id, number, change_note, started_at) values (${t.id}, ${r.number}, ${r.changeNote ?? null}, ${r.startedAt})`,
    ),
    ...sampleSessions.map(
      (s) =>
        db`insert into sessions (id, test_id, round_number, tester_name, device, started_at, ended_at, outcome, ease_score, comment, events, is_sample)
           values (${s.id}, ${t.id}, ${s.roundNumber}, ${s.testerName ?? null}, ${s.device}, ${s.startedAt}, ${s.endedAt ?? null},
                   ${s.outcome}, ${s.easeScore ?? null}, ${s.comment ?? null}, ${JSON.stringify(s.events)}::jsonb, true)`,
    ),
  ]);
}

// ── tests ────────────────────────────────────────────────────────

export async function createTest(input: CreateTestInput) {
  const db = sql();
  const id = randomId(8);
  const ownerKey = randomId(20);
  const rows = await db.transaction([
    db`insert into tests (id, name, builder_name, prototype_url, task, success_url_contains, owner_key_hash)
       values (${id}, ${input.name}, ${input.builderName}, ${input.prototypeUrl}, ${input.task}, ${input.successUrlContains ?? null}, ${hashKey(ownerKey)})
       returning *`,
    db`insert into rounds (test_id, number) values (${id}, 1)`,
  ]);
  return { test: toTest((rows[0] as Row[])[0]), ownerKey };
}

async function loadTest(id: string) {
  if (id === SAMPLE_TEST_ID) await ensureSample();
  const rows = await sql()`select * from tests where id = ${id}`;
  if (!rows.length) throw new HttpError(404, "Test not found");
  return rows[0];
}

async function loadOwned(id: string, key: string) {
  const row = await loadTest(id);
  if (!key || row.owner_key_hash !== hashKey(key)) throw new HttpError(403, "The private key in this dashboard link is missing or wrong.");
  return row;
}

export async function getDetail(id: string, key: string, you?: string): Promise<TestDetail> {
  const row = await loadOwned(id, key);
  const db = sql();
  const [rounds, sessions] = await Promise.all([
    db`select * from rounds where test_id = ${id} order by number`,
    db`select * from sessions where test_id = ${id} order by started_at`,
  ]);
  const rs = rounds.map(toRound);
  const ss = sessions.map(toSession);
  if (row.is_sample) return sampleDetail(toTest(row), rs, ss, you);
  return { test: toTest(row), rounds: rs, sessions: ss, ...buildDetail(ss, rs) };
}

/** body: { changeNote, task? } — see parseNewRound */
export async function addRound(id: string, key: string, body: unknown): Promise<Round> {
  const row = await loadOwned(id, key);
  if (row.is_sample) throw new HttpError(403, "The sample test is read-only. Create your own test to run rounds.");
  const r = parseNewRound(body, {
    task: row.task as string,
    successUrlContains: (row.success_url_contains as string | null) ?? undefined,
  });
  const next = (row.current_round as number) + 1;
  const db = sql();
  const queries = [
    db`insert into rounds (test_id, number, change_note) values (${id}, ${next}, ${r.changeNote}) returning *`,
    db`update tests set current_round = ${next} where id = ${id}`,
  ];
  if (r.task) queries.push(db`update tests set task = ${r.task} where id = ${id}`);
  if (r.successUrlContains !== undefined)
    queries.push(db`update tests set success_url_contains = ${r.successUrlContains} where id = ${id}`);
  const res = await db.transaction(queries);
  return toRound((res[0] as Row[])[0]);
}

export async function getPublic(id: string): Promise<PublicTest> {
  const t = toTest(await loadTest(id));
  return {
    id: t.id,
    name: t.name,
    builderName: t.builderName,
    task: t.task,
    prototypeUrl: t.prototypeUrl,
    successUrlContains: t.successUrlContains,
    isSample: t.isSample,
  };
}

// ── sessions ─────────────────────────────────────────────────────

export async function startSession(testId: string, testerName: string | undefined, device: Session["device"]) {
  const t = toTest(await loadTest(testId));
  const sessionId = randomId(12);
  const db = sql();
  await db`insert into sessions (id, test_id, round_number, tester_name, device)
           values (${sessionId}, ${testId}, ${t.currentRound}, ${testerName ?? null}, ${device})`;
  // the public sample keeps only the latest visitor sessions
  if (t.isSample)
    await db`delete from sessions where test_id = ${testId} and not is_sample and id not in (
               select id from sessions where test_id = ${testId} and not is_sample order by started_at desc limit 200)`;
  const u = t.prototypeUrl;
  const hashAt = u.indexOf("#");
  const base = hashAt >= 0 ? u.slice(0, hashAt) : u;
  const hash = hashAt >= 0 ? u.slice(hashAt) : "";
  return { sessionId, startUrl: `${base}${base.includes("?") ? "&" : "?"}ft=${sessionId}${hash}` };
}

export async function appendEvents(sessionId: string, events: TestEvent[]) {
  const rows = await sql()`
    update sessions set events = events || ${JSON.stringify(events)}::jsonb
    where id = ${sessionId}
      and started_at > now() - interval '3 hours'
      and jsonb_array_length(events) < 3000
    returning id`;
  if (!rows.length) throw new HttpError(404, "Session not found or closed");
}

export async function endSession(
  sessionId: string,
  body: { outcome?: Outcome; easeScore?: Session["easeScore"]; comment?: string },
) {
  const rows = await sql()`
    update sessions set
      outcome = case when outcome = 'in_progress' and ${body.outcome ?? null}::text is not null then ${body.outcome ?? null}::text else outcome end,
      ease_score = coalesce(${body.easeScore ?? null}::int, ease_score),
      comment = coalesce(${body.comment ?? null}::text, comment),
      ended_at = coalesce(ended_at, now())
    where id = ${sessionId} and started_at > now() - interval '6 hours'
    returning id`;
  if (!rows.length) throw new HttpError(404, "Session not found or closed");
}
