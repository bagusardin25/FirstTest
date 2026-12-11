// Postgres (Neon, serverless HTTP driver). One lazily-created client per process.
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Run `vercel env pull .env.local` (see README).");
    client = neon(url);
  }
  return client;
}

/** Idempotent schema. Run by `pnpm db:migrate`; safe to run again. */
export const SCHEMA = [
  `create table if not exists tests (
    id text primary key,
    name text not null,
    builder_name text not null,
    prototype_url text not null,
    task text not null,
    success_url_contains text,
    owner_key_hash text not null,
    is_sample boolean not null default false,
    current_round int not null default 1,
    created_at timestamptz not null default now()
  )`,
  `create table if not exists rounds (
    test_id text not null references tests(id) on delete cascade,
    number int not null,
    change_note text,
    started_at timestamptz not null default now(),
    primary key (test_id, number)
  )`,
  `create table if not exists sessions (
    id text primary key,
    test_id text not null references tests(id) on delete cascade,
    round_number int not null,
    tester_name text,
    device text not null,
    started_at timestamptz not null default now(),
    ended_at timestamptz,
    outcome text not null default 'in_progress',
    ease_score int,
    comment text,
    events jsonb not null default '[]'::jsonb,
    is_sample boolean not null default false
  )`,
  `create index if not exists sessions_test_idx on sessions (test_id, started_at)`,
];
