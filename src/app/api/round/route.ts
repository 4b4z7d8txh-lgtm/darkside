import { getObserverForm } from "@/lib/round/form";
import { bearer, handle, limits, problem, reply } from "@/lib/round/http";
import { formId } from "@/lib/round/observer-form";
import { createRound, deleteRound, readRound } from "@/lib/round/service";

/** Start a round. The reply is the only time the two keys are ever sent. */
export async function POST(request: Request) {
  return handle(request, limits.create, async (db) => {
    const form = getObserverForm();
    if (!form) return problem("off");
    return reply(await createRound(db, formId(form), new Date()), 201);
  });
}

/** How many people have answered. */
export async function GET(request: Request) {
  return handle(request, limits.read, async (db) => {
    const ownerKey = bearer(request);
    const round = ownerKey ? await readRound(db, ownerKey, new Date()) : null;
    return round ? reply(round) : problem("ended");
  });
}

/** Delete a round and every answer in it. */
export async function DELETE(request: Request) {
  return handle(request, limits.read, async (db) => {
    const ownerKey = bearer(request);
    if (!ownerKey) return problem("invalid");
    await deleteRound(db, ownerKey);
    return reply({ done: true });
  });
}
