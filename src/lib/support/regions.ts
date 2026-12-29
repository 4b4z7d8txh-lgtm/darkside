import { z } from "zod";
import data from "../../../data/support/regions.json";
import type { SupportTopic } from "@/lib/instruments/schema";

/** What someone may need. Every region has at least one contact for each. */
export const NEEDS = ["crisis", "being-hurt", "own-behaviour"] as const;
export type Need = (typeof NEEDS)[number];

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const line = z.string().min(1);
const link = z.url({ protocol: /^https$/ });
const number = z.string().regex(/^[0-9][0-9 -]*$/);

const contactSchema = z
  .strictObject({
    id: slug,
    name: line,
    /** Part of the country it serves, if that isn't all of it. */
    area: line.optional(),
    needs: z.array(z.enum(NEEDS)).min(1),
    who: line,
    phone: number.optional(),
    text: z.strictObject({ number, keyword: line.optional() }).optional(),
    hours: line.optional(),
    website: link,
    /** Official pages that state the number and the hours. */
    sources: z.array(link).min(1),
    checked: z.iso.date(),
  })
  .refine((contact) => Boolean(contact.hours) || !(contact.phone || contact.text), {
    message: "Say when someone answers.",
  });
export type Contact = z.infer<typeof contactSchema>;

const regionSchema = z
  .strictObject({
    id: slug,
    name: line,
    emergency: z
      .strictObject({
        number: number.optional(),
        note: line.optional(),
        sources: z.array(link).min(1),
      })
      .refine((emergency) => emergency.number || emergency.note, {
        message: "Say who to call in an emergency.",
      }),
    contacts: z.array(contactSchema).min(1),
    /** Where to go for help that isn't urgent. Without it, the page gives general advice. */
    firstSteps: z
      .array(
        z.strictObject({
          title: line,
          body: line,
          link: z.strictObject({ label: line, url: link }).optional(),
        }),
      )
      .min(1)
      .optional(),
  })
  .refine(
    (region) => NEEDS.every((need) => region.contacts.some(({ needs }) => needs.includes(need))),
    { message: `Every region needs a contact for ${NEEDS.join(", ")}.` },
  );
export type Region = z.infer<typeof regionSchema>;

export const supportSchema = z
  .strictObject({
    default: slug,
    /** Where "leave this page" goes. Something dull that anyone might have open. */
    exitUrl: link,
    regions: z.array(regionSchema).min(1),
  })
  .refine((support) => support.regions.some((region) => region.id === support.default), {
    message: "The default region isn't in the list.",
  });

// A broken file stops the build, so wrong contacts can't reach anyone.
const support = supportSchema.parse(data);

export const REGIONS: readonly Region[] = support.regions;
export const EXIT_URL = support.exitUrl;

/** The chosen region, or the site's default when nothing (or something unknown) was chosen. */
export function findRegion(id: string | null): Region {
  const byId = (wanted: string | null) => REGIONS.find((region) => region.id === wanted);
  return (byId(id) ?? byId(support.default)) as Region;
}

const TOPIC_NEEDS: Record<SupportTopic, readonly Need[]> = {
  distress: ["crisis"],
  "self-harm": ["crisis"],
  "hurting-others": ["own-behaviour", "crisis"],
  "being-hurt": ["being-hurt"],
  conflict: ["own-behaviour"],
  pressure: ["own-behaviour"],
};

/**
 * Contacts for some topics, each one once. Several topics at once only bring the best fit for
 * each, because a long list is no help in a hard moment.
 */
export function contactsFor(region: Region, topics: readonly SupportTopic[]): Contact[] {
  const wanted = topics.flatMap((topic) => TOPIC_NEEDS[topic].slice(0, topics.length > 1 ? 1 : 2));
  const needs = topics.length > 1 ? NEEDS.filter((need) => wanted.includes(need)) : wanted;
  const contacts = needs.flatMap((need) =>
    region.contacts.filter((contact) => contact.needs.includes(need)),
  );
  return [...new Set(contacts)];
}

/** The day the oldest entry was checked, so nobody trusts a list that has gone stale. */
export function checkedOn(region: Region): string {
  return region.contacts.map((contact) => contact.checked).sort()[0] as string;
}

const digits = (value: string) => value.replaceAll(/[^0-9]/g, "");
export const telHref = (value: string) => `tel:${digits(value)}`;

/** Opens the messages app with the number, and the first word where one is needed. */
export function smsHref({ number: to, keyword }: NonNullable<Contact["text"]>): string {
  return `sms:${digits(to)}${keyword ? `?body=${encodeURIComponent(keyword)}` : ""}`;
}
