import type { NextRequest } from "next/server";
import { handle, preflight, readJson } from "@/lib/server/http";
import { appendEvents } from "@/lib/server/store";
import { parseEvents } from "@/lib/server/validate";

export const OPTIONS = preflight;

export async function POST(req: NextRequest, ctx: RouteContext<"/api/sessions/[id]/events">) {
  return handle(async () => {
    const { id } = await ctx.params;
    await appendEvents(id, parseEvents(await readJson(req)));
    return Response.json({ ok: true });
  }, true);
}
