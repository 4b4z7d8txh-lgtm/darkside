"use client";

import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container, PageHeader } from "@/components/ui/page";
import { crash } from "@/content/en-GB/crash";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { findRegion, telHref } from "@/lib/support/regions";
import "./globals.css";

/**
 * Shown when even the header can't be drawn. The support page is down as well then, so the
 * numbers are right here, for the site's default country and for everyone else.
 */
export default function GlobalError({ retry }: { retry: () => void }) {
  const { emergency, contacts } = findRegion(null);
  const elsewhere = findRegion("other");
  return (
    <html lang={DEFAULT_LOCALE}>
      <body className="font-sans">
        <title>{crash.title}</title>
        <main className="py-12 sm:py-20">
          <Container width="text">
            <PageHeader title={crash.title} intro={crash.body} />
            <Button onClick={retry}>{crash.retry}</Button>
            <Card className="mt-12">
              <h2 className="text-xl font-bold">{crash.help}</h2>
              <ul className="mt-3 divide-y divide-line">
                {emergency.number ? (
                  <Line name={crash.danger} number={emergency.number} />
                ) : (
                  <li className="py-3">{emergency.note}</li>
                )}
                {contacts.map(({ id, name, area, hours, phone }) =>
                  phone ? (
                    <Line
                      key={id}
                      name={area ? `${name} (${area})` : name}
                      number={phone}
                      hours={hours}
                    />
                  ) : null,
                )}
                {elsewhere.contacts.map(({ id, name, website }) => (
                  <li key={id} className="py-3">
                    {elsewhere.name}:{" "}
                    <a href={website} className="link">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          </Container>
        </main>
      </body>
    </html>
  );
}

function Line({ name, number, hours }: { name: string; number: string; hours?: string }) {
  return (
    <li className="flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <span>
        <span className="font-semibold">{name}</span>
        {hours ? <span className="block text-muted">{hours}</span> : null}
      </span>
      <a href={telHref(number)} className={buttonClass("secondary", "shrink-0")}>
        {number}
      </a>
    </li>
  );
}
