"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Container } from "@/components/ui/page";
import { downloadText } from "@/lib/download";
import { hasPersonalData } from "@/lib/store/schema";
import { toFile } from "@/lib/store/transfer";
import { useMirror } from "@/lib/store/use-mirror";

/** Shown above any page when the browser can't save, or can't read what it saved before. */
export function DataNotices() {
  const t = useTranslations("Privacy.notice");
  const { ready, mode, snapshot, store } = useMirror();
  if (!ready || !(snapshot.saveFailed || snapshot.damaged)) return null;
  const { state, saveFailed, damaged } = snapshot;
  return (
    <Container className="mb-8 space-y-4">
      {saveFailed ? (
        <Notice title={t("notSaving.title")} role="alert">
          <p>{t("notSaving.body")}</p>
          {hasPersonalData(state) ? (
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                const { name, text } = toFile(state, mode, new Date());
                downloadText(name, "application/json", text);
              }}
            >
              {t("notSaving.action")}
            </Button>
          ) : null}
        </Notice>
      ) : null}
      {damaged ? (
        <Notice title={t("damaged.title")}>
          <p>{t("damaged.body")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() => downloadText("mirror-unreadable.txt", "text/plain", damaged)}
            >
              {t("damaged.download")}
            </Button>
            <Button variant="secondary" onClick={store.dismissDamaged}>
              {t("damaged.delete")}
            </Button>
          </div>
        </Notice>
      ) : null}
    </Container>
  );
}
