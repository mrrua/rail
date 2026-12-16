import { boardVersion, getLiveBoard } from "@/lib/amtrak/board";

/** Lets open pages ask whether there is anything new before they refresh. */
export async function GET() {
  return Response.json(
    { version: boardVersion(await getLiveBoard()) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
