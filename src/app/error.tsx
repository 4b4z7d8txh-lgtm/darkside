"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Container, PageHeader } from "@/components/ui/page";

/** Shown inside the normal page frame when one page fails. Nothing about it is sent anywhere. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("Errors.failed");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  // Errors from the server carry a code that also stands in the server's log.
  const code = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <Container width="text">
      <PageHeader headingRef={heading} title={t("title")} intro={t("body")} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={retry}>{t("retry")}</Button>
        <LinkButton href="/" variant="secondary">
          {t("home")}
        </LinkButton>
      </div>
      {code ? <p className="mt-8 text-muted">{t("code", { code })}</p> : null}
    </Container>
  );
}
