import { readCode } from "@/lib/round/codes";
import { getObserverForm } from "@/lib/round/form";
import { bearer, handle, limits, problem, readBody, reply } from "@/lib/round/http";
import { answerSchema } from "@/lib/round/messages";
import { formId } from "@/lib/round/observer-form";
import { plausible } from "@/lib/round/rules";
import { addAnswer, withdrawAnswer } from "@/lib/round/service";

/** One observer's totals. The reply holds the code that takes them back. */
export async function POST(request: Request) {
  return handle(request, limits.answer, async (db) => {
    const form = getObserverForm();
    if (!form) return problem("off");
    const linkKey = bearer(request);
    const body = await readBody(request, answerSchema);
    if (!linkKey || !body || !plausible(form, body.totals)) return problem("invalid");
    const saved = await addAnswer(db, linkKey, formId(form), body.totals, new Date());
    return typeof saved === "string" ? problem(saved) : reply(saved, 201);
  });
}

/** Take answers back with the code from the reply above. */
export async function DELETE(request: Request) {
  return handle(request, limits.answer, async (db) => {
    const code = readCode(bearer(request) ?? "");
    if (!code) return problem("invalid");
    return (await withdrawAnswer(db, code)) ? reply({ done: true }) : problem("ended");
  });
}
