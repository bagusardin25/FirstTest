// Database tasks. Needs DATABASE_URL (pnpm db:* load it from .env.local).
//   pnpm db:migrate       create tables (idempotent) and the sample test
//   pnpm db:reset-sample  put the public sample test back to its fixture state
import { SCHEMA, sql } from "../lib/server/db";
import { ensureSample, resetSample } from "../lib/server/store";

async function main(cmd: string | undefined) {
  if (cmd === "migrate") {
    for (const stmt of SCHEMA) await sql().query(stmt);
    await ensureSample();
    console.log("✓ schema ready, sample test present");
  } else if (cmd === "reset-sample") {
    await resetSample();
    console.log("✓ sample test reset to fixture data");
  } else {
    console.error("usage: tsx scripts/db.ts migrate|reset-sample");
    process.exitCode = 1;
  }
}

main(process.argv[2]).catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
