// One-off cleanup after Experiment 01 Round 1 (12 Dec 2026):
// 1) delete tests created *during* tester runs (the dogfood test and the sample stay),
// 2) remove query values from URLs already saved before the redaction fix.
import { neon } from "@neondatabase/serverless";
import { redactUrl } from "../lib/url";
import type { TestEvent } from "../lib/types";

async function main() {
  const sql = neon(process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "");
  const keep = ["demo", process.env.FIRSTTEST_DOGFOOD_ID ?? ""];
  const extra = await sql`select id, name from tests where not (id = any(${keep}))`;
  for (const t of extra) {
    await sql`delete from sessions where test_id = ${t.id}`;
    await sql`delete from rounds where test_id = ${t.id}`;
    await sql`delete from tests where id = ${t.id}`;
  }
  console.log(`deleted ${extra.length} test(s) created during runs`);
  const rows = await sql`select id, events from sessions where not is_sample`;
  let changed = 0;
  for (const r of rows) {
    const events = (r.events as TestEvent[]).map((e) => ({ ...e, url: redactUrl(e.url) }));
    if (JSON.stringify(events) !== JSON.stringify(r.events)) {
      await sql`update sessions set events = ${JSON.stringify(events)}::jsonb where id = ${r.id}`;
      changed++;
    }
  }
  console.log(`redacted URLs in ${changed} session(s)`);
}
main();
