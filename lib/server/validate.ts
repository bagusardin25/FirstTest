// Request validation. Rebuilds every object from known fields only, so nothing
// unexpected (or oversized) reaches the database.
import { redactUrl, withScheme } from "../url";
import type { CreateTestInput, Outcome, Session, TestEvent, TestEventType } from "../types";

export class BadRequest extends Error {}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

export function parseCreateTest(body: unknown): CreateTestInput {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = str(b.name, 80);
  const builderName = str(b.builderName, 60) || "A builder";
  const prototypeUrl = withScheme(str(b.prototypeUrl, 500));
  const task = str(b.task, 200);
  const successUrlContains = str(b.successUrlContains, 200) || undefined;
  if (name.length < 2) throw new BadRequest("Give your prototype a short name.");
  try {
    const u = new URL(prototypeUrl);
    if (!/^https?:$/.test(u.protocol)) throw new Error();
  } catch {
    throw new BadRequest("Enter the full prototype link, starting with https://");
  }
  if (task.length < 8 || task.length > 160) throw new BadRequest("The task should be one sentence, 8–160 characters.");
  return { name, builderName, prototypeUrl, task, successUrlContains };
}

const EVENT_TYPES: TestEventType[] = ["start", "click", "nav", "done", "giveup"];
const quoted = (v?: string) => (v ? `“${v}”` : "(none)");
export const taskChange = (from: string, to: string) => `Task wording changed from ${quoted(from)} to ${quoted(to)}.`;
export const successChange = (from?: string, to?: string) =>
  `Success page changed from ${quoted(from)} to ${quoted(to)}.`;

/**
 * A round's change note plus plain sentences about edits to the test itself, so
 * the iteration log shows why the task or the success rule differs from earlier rounds.
 */
export function noteWithChanges(note: string, changes: string[]): string {
  const base0 = note.trim();
  if (!changes.length) return base0.slice(0, 500);
  const extra = ` ${changes.join(" ")}`;
  const base = base0.slice(0, Math.max(0, 499 - extra.length)).trimEnd(); // 1 spare for the period
  return ((/[.!?…]$/.test(base) ? base : `${base}.`) + extra).slice(0, 500);
}

export interface NewRound {
  changeNote: string;
  task?: string;
  /** null clears it (testers press "I'm done" themselves) */
  successUrlContains?: string | null;
}

/** POST /api/tests/:id/rounds body: { changeNote, task?, successUrlContains? }. Values equal to the current ones are ignored. */
export function parseNewRound(body: unknown, current: { task: string; successUrlContains?: string }): NewRound {
  const b = (body ?? {}) as Record<string, unknown>;
  const note = str(b.changeNote, 500);
  if (note.length < 10) throw new BadRequest("Describe what you changed (at least 10 characters).");
  const out: NewRound = { changeNote: note };
  const changes: string[] = [];
  const task = str(b.task, 200);
  if (task && task !== current.task) {
    if (task.length < 8 || task.length > 160) throw new BadRequest("The task should be one sentence, 8–160 characters.");
    out.task = task;
    changes.push(taskChange(current.task, task));
  }
  if (typeof b.successUrlContains === "string") {
    const success = str(b.successUrlContains, 200);
    if (success !== (current.successUrlContains ?? "")) {
      out.successUrlContains = success || null;
      changes.push(successChange(current.successUrlContains, success || undefined));
    }
  }
  out.changeNote = noteWithChanges(note, changes);
  return out;
}

const MAX_T = 3 * 60 * 60 * 1000;

export function parseEvents(body: unknown): TestEvent[] {
  const list = (body as { events?: unknown })?.events;
  if (!Array.isArray(list) || list.length === 0 || list.length > 300) throw new BadRequest("Send 1–300 events.");
  return list.map((raw): TestEvent => {
    const e = (raw ?? {}) as Record<string, unknown>;
    const t = num(e.t);
    const type = e.type as TestEventType;
    if (t === undefined || t < 0 || t > MAX_T || !EVENT_TYPES.includes(type)) throw new BadRequest("Bad event.");
    const out: TestEvent = { t: Math.round(t), type, url: redactUrl(str(e.url, 500)) || "/" };
    const x = num(e.x);
    const y = num(e.y);
    if (x !== undefined && y !== undefined) {
      out.x = Math.round(x);
      out.y = Math.round(y);
    }
    if (type === "click") {
      const tg = (e.target ?? {}) as Record<string, unknown>;
      out.target = {
        tag: str(tg.tag, 20) || "?",
        text: str(tg.text, 60),
        selector: str(tg.selector, 300),
        interactive: tg.interactive === true,
      };
      out.changed = e.changed === true;
    }
    return out;
  });
}

const OUTCOMES: Outcome[] = ["success", "missed_goal", "gave_up", "abandoned"];

export function parseEnd(body: unknown): {
  outcome?: Outcome;
  easeScore?: Session["easeScore"];
  comment?: string;
} {
  const b = (body ?? {}) as Record<string, unknown>;
  const outcome = OUTCOMES.includes(b.outcome as Outcome) ? (b.outcome as Outcome) : undefined;
  const ease = num(b.easeScore);
  const easeScore = ease && ease >= 1 && ease <= 5 ? (Math.round(ease) as Session["easeScore"]) : undefined;
  const comment = str(b.comment, 500) || undefined;
  return { outcome, easeScore, comment };
}

export function parseStartSession(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const testId = str(b.testId, 40);
  if (!testId) throw new BadRequest("Missing testId.");
  return {
    testId,
    testerName: str(b.testerName, 40) || undefined,
    device: (b.device === "mobile" ? "mobile" : "desktop") as Session["device"],
  };
}
