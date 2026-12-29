import { hasPersonalData } from "@/lib/store/schema";
import { useMirror } from "@/lib/store/use-mirror";
import { findRegion, type Region } from "@/lib/support/regions";

/** Whose helplines to show. The default country until the browser has read the person's choice. */
export function useRegion(): { ready: boolean; region: Region; choose: (id: string) => void } {
  const mirror = useMirror();
  const choose = (id: string) => {
    if (!mirror.ready) return;
    const { snapshot, store } = mirror;
    // Nobody has agreed to saving yet, so this choice only lasts until the tab closes.
    if (!snapshot.state.consent && !hasPersonalData(snapshot.state)) store.setPersistence("tab");
    store.update((state) => ({ ...state, settings: { ...state.settings, region: id } }));
  };
  return {
    ready: mirror.ready,
    region: findRegion(mirror.snapshot?.state.settings.region ?? null),
    choose,
  };
}
