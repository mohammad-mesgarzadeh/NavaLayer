import { getTranslations } from "next-intl/server";

import { contactInfoDetails, type ContactInfoDetailId } from "@/data/contact";

interface MessageReader {
  has(key: string): boolean;
  raw(key: string): unknown;
  (key: string): string;
}

function asReader(translator: unknown): MessageReader {
  return translator as MessageReader;
}

function readString(t: MessageReader, key: string): string | undefined {
  if (!t.has(key)) {
    return undefined;
  }
  const value: unknown = t.raw(key);
  if (typeof value !== "string") {
    return undefined;
  }
  return value.trim().length > 0 ? value : undefined;
}

function requireString(t: MessageReader, key: string): string {
  const value = readString(t, key);
  if (value === undefined) {
    throw new Error(`Missing required localized contact message: ${key}`);
  }
  return value;
}

function requireStringList(t: MessageReader, key: string): readonly string[] {
  if (!t.has(key)) {
    throw new Error(`Missing required localized contact message list: ${key}`);
  }
  const value: unknown = t.raw(key);
  if (!Array.isArray(value)) {
    throw new Error(`Expected localized contact message list: ${key}`);
  }
  const items = value.filter(
    (entry): entry is string => typeof entry === "string" && entry.trim().length > 0,
  );
  if (items.length === 0) {
    throw new Error(`Empty localized contact message list: ${key}`);
  }
  return items;
}

export interface ContactHeroContent {
  eyebrow: string;
  headline: string;
  statement: string;
  description: string;
  previewBadge: string;
  primaryCta: string;
  secondaryCta: string;
  visual: {
    eyebrow: string;
    caption: string;
    ariaLabel: string;
    layers: readonly string[];
  };
}

export interface ContactInfoDetailContent {
  id: ContactInfoDetailId;
  index: string;
  label: string;
  value: string;
  note: string;
}

export interface ContactInfoContent {
  meta: {
    index: string;
    eyebrow: string;
    title: string;
    description: string;
  };
  emailTitle: string;
  emailBadge: string;
  emailNote: string;
  details: readonly ContactInfoDetailContent[];
  nextStepsTitle: string;
  nextSteps: readonly string[];
  placeholderNote: string;
  alternativesTitle: string;
}

export interface ContactPageContent {
  hero: ContactHeroContent;
  info: ContactInfoContent;
}

/** Resolves localized Contact page copy into a typed view model. */
export async function getContactPageContent(): Promise<ContactPageContent> {
  const pageT = asReader(await getTranslations("Pages.contact"));
  const infoT = asReader(await getTranslations("Contact.info"));

  const hero: ContactHeroContent = {
    eyebrow: requireString(pageT, "eyebrow"),
    headline: requireString(pageT, "hero.headline"),
    statement: requireString(pageT, "hero.statement"),
    description: requireString(pageT, "hero.description"),
    previewBadge: requireString(pageT, "hero.previewBadge"),
    primaryCta: requireString(pageT, "hero.primaryCta"),
    secondaryCta: requireString(pageT, "hero.secondaryCta"),
    visual: {
      eyebrow: requireString(pageT, "hero.visual.eyebrow"),
      caption: requireString(pageT, "hero.visual.caption"),
      ariaLabel: requireString(pageT, "hero.visual.ariaLabel"),
      layers: requireStringList(pageT, "hero.visual.layers"),
    },
  };

  const info: ContactInfoContent = {
    meta: {
      index: "01",
      eyebrow: requireString(infoT, "eyebrow"),
      title: requireString(infoT, "title"),
      description: requireString(infoT, "description"),
    },
    emailTitle: requireString(infoT, "emailTitle"),
    emailBadge: requireString(infoT, "emailBadge"),
    emailNote: requireString(infoT, "emailNote"),
    details: contactInfoDetails.map((detail) => {
      const base = `detailItems.${detail.id}`;
      return {
        id: detail.id,
        index: detail.index,
        label: requireString(infoT, `${base}.label`),
        value: requireString(infoT, `${base}.value`),
        note: requireString(infoT, `${base}.note`),
      };
    }),
    nextStepsTitle: requireString(infoT, "nextStepsTitle"),
    nextSteps: requireStringList(infoT, "nextSteps"),
    placeholderNote: requireString(infoT, "placeholderNote"),
    alternativesTitle: requireString(infoT, "alternativesTitle"),
  };

  return { hero, info };
}
