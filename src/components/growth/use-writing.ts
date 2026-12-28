"use client";

import { clearUnsaved, typeUnsaved } from "@/lib/growth/actions";
import { useMirror } from "@/lib/store/use-mirror";

/** Text fields that are kept in this browser while someone types, until they save or clear them. */
export function useWriting(form: string) {
  const mirror = useMirror();
  const fields: Record<string, string> = mirror.ready
    ? (mirror.snapshot.state.growth.unsaved[form] ?? {})
    : {};
  return {
    mirror,
    fields,
    hasText: Object.keys(fields).length > 0,
    type: (field: string, text: string) =>
      mirror.store?.update(typeUnsaved(form, { [field]: text })),
    clear: () => mirror.store?.update(clearUnsaved(form)),
  };
}
