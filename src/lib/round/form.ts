import "server-only";
import { getEnv } from "@/lib/env";
import { isLiveReady } from "@/lib/instruments/gate";
import { getRunnableInstrument } from "@/lib/instruments/registry";
import type { InstrumentFile } from "@/lib/instruments/schema";
import { observerForm } from "./observer-form";
import { OBSERVED } from "./rules";

/** The statements observers answer, or null when their wording isn't cleared for live use. */
export function getObserverForm(): InstrumentFile | null {
  const instrument = getRunnableInstrument(OBSERVED.live, "live");
  const form = instrument ? observerForm(instrument) : null;
  return form && isLiveReady(form) ? form : null;
}

/** Whether people can start a round on this site: it takes a database and a cleared form. */
export const roundsAvailable = (): boolean =>
  Boolean(getEnv().DATABASE_URL && getObserverForm());
