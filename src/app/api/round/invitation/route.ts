import { getObserverForm } from "@/lib/round/form";
import { bearer, handle, limits, problem, reply } from "@/lib/round/http";
import { formId } from "@/lib/round/observer-form";
import { readInvitation } from "@/lib/round/service";

/** Whether a link still takes answers. */
export async function GET(request: Request) {
  return handle(request, limits.read, async (db) => {
    const form = getObserverForm();
    const linkKey = bearer(request);
    if (!form) return problem("off");
    if (!linkKey) return problem("invalid");
    return reply({ state: await readInvitation(db, linkKey, formId(form), new Date()) });
  });
}
