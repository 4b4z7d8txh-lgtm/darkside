import { getObserverForm } from "@/lib/round/form";
import { bearer, handle, limits, problem, reply } from "@/lib/round/http";
import { closeRound } from "@/lib/round/service";

/** Close a round and hand over the averages. The answers behind them are deleted. */
export async function POST(request: Request) {
  return handle(request, limits.read, async (db) => {
    const form = getObserverForm();
    const ownerKey = bearer(request);
    if (!form) return problem("off");
    if (!ownerKey) return problem("ended");
    const scales = form.subscales.map(({ id, itemIds }) => ({ id, itemCount: itemIds.length }));
    const closed = await closeRound(db, ownerKey, scales, new Date());
    if (!closed) return problem("ended");
    return closed === "too-few" ? problem("too-few") : reply(closed);
  });
}
