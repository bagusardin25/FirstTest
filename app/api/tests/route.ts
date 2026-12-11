import type { NextRequest } from "next/server";
import { handle, readJson } from "@/lib/server/http";
import { createTest } from "@/lib/server/store";
import { parseCreateTest } from "@/lib/server/validate";

export async function POST(req: NextRequest) {
  return handle(async () => {
    const input = parseCreateTest(await readJson(req));
    const { test, ownerKey } = await createTest(input);
    const o = req.nextUrl.origin;
    return Response.json(
      {
        test,
        ownerKey,
        snippet: `<script src="${o}/t.js" data-firsttest="${test.id}" defer></script>`,
        testerLink: `${o}/go/${test.id}`,
        dashboardLink: `${o}/d/${test.id}?key=${ownerKey}`,
      },
      { status: 201 },
    );
  });
}
