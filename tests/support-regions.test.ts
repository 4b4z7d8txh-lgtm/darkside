import { describe, expect, it } from "vitest";
import data from "../data/support/regions.json";
import { SUPPORT_TOPICS } from "@/lib/instruments/schema";
import {
  checkedOn,
  contactsFor,
  findRegion,
  REGIONS,
  smsHref,
  supportSchema,
  telHref,
} from "@/lib/support/regions";

const uk = findRegion("gb");

describe("support contacts", () => {
  it("offers the UK by default, with Samaritans and NHS 111", () => {
    expect(findRegion(null).id).toBe("gb");
    expect(findRegion("atlantis").id).toBe("gb");
    expect(uk.contacts.slice(0, 2).map(({ name, phone }) => [name, phone])).toEqual([
      ["Samaritans", "116 123"],
      ["NHS 111", "111"],
    ]);
    expect(uk.emergency.number).toBe("999");
  });

  it.each(REGIONS.map((region) => [region.name, region] as const))(
    "%s has someone for every topic and no contact twice",
    (_name, region) => {
      for (const topic of SUPPORT_TOPICS) expect(contactsFor(region, [topic])).not.toEqual([]);
      const ids = region.contacts.map((contact) => contact.id);
      expect(new Set(ids).size).toBe(ids.length);
    },
  );

  it("covers all four nations for people being hurt", () => {
    const areas = contactsFor(uk, ["being-hurt"]).map((contact) => contact.area);
    expect(areas).toEqual(["England", "Scotland", "Wales", "Northern Ireland", undefined]);
  });

  it("puts help with one's own behaviour first when someone fears hurting others", () => {
    const names = contactsFor(uk, ["hurting-others"]).map((contact) => contact.name);
    expect(names).toEqual(["Respect Phoneline", "Samaritans", "NHS 111", "Lifeline"]);
  });

  it("keeps the list short when several topics come up, with crisis lines first", () => {
    const names = contactsFor(uk, ["hurting-others", "self-harm"]).map(({ name }) => name);
    expect(names).toEqual(["Samaritans", "NHS 111", "Lifeline", "Respect Phoneline"]);
    const both = contactsFor(uk, ["being-hurt", "hurting-others"]).map(({ name }) => name);
    expect(both).toHaveLength(6);
    expect(both).not.toContain("Samaritans");
  });

  it("lists a contact once when several topics lead to it", () => {
    const hotline = contactsFor(findRegion("us"), ["being-hurt", "conflict"]);
    expect(hotline.map((contact) => contact.id)).toEqual(["national-domestic-violence-hotline"]);
  });

  it("dials the digits and nothing else", () => {
    expect(telHref("0808 80 10 800")).toBe("tel:08088010800");
    expect(telHref("800-799-7233")).toBe("tel:8007997233");
    expect(smsHref({ number: "50808", keyword: "HELLO" })).toBe("sms:50808?body=HELLO");
    expect(smsHref({ number: "988" })).toBe("sms:988");
  });

  it("dates the list by its oldest entry", () => {
    const [first, ...others] = uk.contacts;
    if (!first) throw new Error("no contacts");
    expect(checkedOn({ ...uk, contacts: [{ ...first, checked: "2026-01-02" }, ...others] })).toBe(
      "2026-01-02",
    );
  });

  it.each([
    ["a need without a contact", (file: typeof data) => void file.regions[0]?.contacts.splice(8)],
    ["an unknown default", (file: typeof data) => void (file.default = "fr")],
    ["a link without encryption", (file: typeof data) => void (file.exitUrl = "http://example.org")],
    [
      "a number without hours",
      (file: typeof data) => void delete (file.regions[0]?.contacts[0] as { hours?: string }).hours,
    ],
  ])("rejects a file with %s", (_label, damage) => {
    const file = structuredClone(data);
    expect(supportSchema.safeParse(file).success).toBe(true);
    damage(file);
    expect(supportSchema.safeParse(file).success).toBe(false);
  });
});
