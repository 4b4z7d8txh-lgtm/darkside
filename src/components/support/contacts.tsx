"use client";

import { ExternalLink, MessageSquare, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/button";
import type { SupportTopic } from "@/lib/instruments/schema";
import { contactsFor, smsHref, telHref, type Contact } from "@/lib/support/regions";
import { useRegion } from "./use-region";

const siteName = (url: string) => new URL(url).hostname.replace(/^www\./, "");

function useTextLabel() {
  const t = useTranslations("Support");
  return ({ number, keyword }: NonNullable<Contact["text"]>) =>
    keyword ? t("textKeyword", { number, keyword }) : t("text", { number });
}

/** One helpline with everything there is to know before calling. */
export function ContactCard({ contact }: { contact: Contact }) {
  const t = useTranslations("Support");
  const textLabel = useTextLabel();
  const site = siteName(contact.website);
  const { phone, text } = contact;
  return (
    <li className="rounded-card border border-line bg-surface p-5 sm:flex sm:items-center sm:justify-between sm:gap-8">
      <div>
        <h3 className="text-lg font-bold">{contact.name}</h3>
        {contact.area ? <p className="text-muted">{contact.area}</p> : null}
        <p className="mt-1">{contact.who}</p>
        {contact.hours ? (
          <p className="mt-1 flex flex-wrap gap-x-4 text-muted">
            {contact.hours}
            <a href={contact.website} className="link">
              {site}
            </a>
          </p>
        ) : null}
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:w-60 sm:shrink-0">
        {phone ? (
          <a href={telHref(phone)} className={buttonClass("primary")}>
            <Phone aria-hidden="true" />
            {t("call", { number: phone })}
          </a>
        ) : null}
        {text ? (
          <a href={smsHref(text)} className={buttonClass(phone ? "secondary" : "primary")}>
            <MessageSquare aria-hidden="true" />
            {textLabel(text)}
          </a>
        ) : null}
        {phone || text ? null : (
          <a href={contact.website} className={buttonClass("primary")}>
            <ExternalLink aria-hidden="true" />
            {t("open", { site })}
          </a>
        )}
      </div>
    </li>
  );
}

/** Names and numbers only, for a note in the middle of something else. */
export function ContactLines({ topics }: { topics: readonly SupportTopic[] }) {
  const { region } = useRegion();
  const textLabel = useTextLabel();
  return (
    <ul className="divide-y divide-current/20 border-y border-current/20">
      {contactsFor(region, topics).map((contact) => {
        const { phone, text, website } = contact;
        return (
          <li
            key={contact.id}
            className="flex flex-wrap items-center justify-between gap-x-6 py-1.5"
          >
            <span>
              {contact.name}
              {contact.area ? <span className="block text-sm">{contact.area}</span> : null}
            </span>
            <a
              href={phone ? telHref(phone) : text ? smsHref(text) : website}
              className="link flex min-h-11 items-center font-bold"
            >
              {phone ?? (text ? textLabel(text) : siteName(website))}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
