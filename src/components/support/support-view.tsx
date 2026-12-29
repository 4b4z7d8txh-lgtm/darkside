"use client";

import { Phone } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { buttonClass, LinkButton } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { checkedOn, NEEDS, telHref } from "@/lib/support/regions";
import { ContactCard } from "./contacts";
import { RegionSelect } from "./region-select";
import { useRegion } from "./use-region";

/** Drawn on the server with the default country, so the numbers are there without any script. */
export function SupportView() {
  const t = useTranslations("Support");
  const format = useFormatter();
  const { region } = useRegion();
  const { emergency } = region;
  return (
    <div className="space-y-12">
      <div className="space-y-6">
        <RegionSelect />
        <Notice tone="care" title={t("emergency")}>
          {emergency.number ? (
            <a href={telHref(emergency.number)} className={buttonClass("secondary", "my-1 text-lg")}>
              <Phone aria-hidden="true" />
              {t("call", { number: emergency.number })}
            </a>
          ) : null}
          {emergency.note ? <p className="mt-2">{emergency.note}</p> : null}
        </Notice>
      </div>

      {NEEDS.map((need) => (
        <section key={need} aria-labelledby={need}>
          <h2 id={need} className="text-2xl font-bold">
            {t(`need.${need}.title`)}
          </h2>
          <p className="mt-1 mb-5">{t(`need.${need}.body`)}</p>
          <ul className="space-y-4">
            {region.contacts
              .filter((contact) => contact.needs.includes(need))
              .map((contact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="later">
        <h2 id="later" className="text-2xl font-bold">
          {t("later.title")}
        </h2>
        <p className="mt-1 mb-4">{t("later.body")}</p>
        <LinkButton href="/professional-help" variant="secondary">
          {t("later.action")}
        </LinkButton>
      </section>

      <p className="text-muted">
        {t("checked", {
          date: format.dateTime(new Date(`${checkedOn(region)}T12:00:00Z`), {
            dateStyle: "long",
            timeZone: "UTC",
          }),
        })}
      </p>
    </div>
  );
}
