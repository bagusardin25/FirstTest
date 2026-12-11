import type { NextRequest } from "next/server";
import { handle, readJson } from "@/lib/server/http";
import { startSession } from "@/lib/server/store";
import { parseStartSession } from "@/lib/server/validate";

export async function POST(req: NextRequest) {
  return handle(async () => {
    const { testId, testerName, device } = parseStartSession(await readJson(req));
    return Response.json(await startSession(testId, testerName, device), { status: 201 });
  });
}
