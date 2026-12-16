import { boardVersion, getLiveBoard } from "@/lib/amtrak/board";
import { AutoRefresh } from "./AutoRefresh";

/** Keeps the page current while it is open. Render it beside the live data, under Suspense. */
export async function LiveUpdates() {
  return <AutoRefresh version={boardVersion(await getLiveBoard())} />;
}
