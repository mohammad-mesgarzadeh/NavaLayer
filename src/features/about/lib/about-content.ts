import { getTranslations } from "next-intl/server";

import {
  aboutIntroItems,
  aboutSkillCategories,
  aboutToolCategories,
  type AboutIntroItemId,
  type AboutSkillCategoryId,
  type AboutToolCategoryId,
} from "@/data/about";
import { principles, type PrincipleId } from "@/data/principles";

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
    throw new Error(`Missing required localized about message: ${key}`);
  }
  return value;
}

function readStringList(t: MessageReader, key: string): readonly string[] | undefined {
  if (!t.has(key)) {
    return undefined;
  }
  const value: unknown = t.raw(key);
  if (!Array.isArray(value)) {
    return undefined;
  }
  const items = value.filter(
    (entry): entry is string => typeof entry === "string" && entry.trim().length > 0,
  );
  return items.length > 0 ? items : undefined;
}

function requireStringList(t: MessageReader, key: string): readonly string[] {
  const value = readStringList(t, key);
  if (!value) {
    throw new Error(`Missing required localized about message list: ${key}`);
  }
  return value;
}

export interface AboutSectionMeta {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export interface AboutHeroContent {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  positioning: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  placeholderNote: string;
  visual: {
    eyebrow: string;
    caption: string;
    ariaLabel: string;
    layers: readonly string[];
  };
}

export interface AboutIntroItemContent {
  id: AboutIntroItemId;
  index: string;
  title: string;
  description: string;
}

export interface AboutIntroContent {
  meta: AboutSectionMeta;
  note: string;
  items: readonly AboutIntroItemContent[];
}

export interface AboutSkillCategoryContent {
  id: AboutSkillCategoryId;
  index: string;
  title: string;
  description: string;
  items: readonly string[];
}

export interface AboutSkillsContent {
  meta: AboutSectionMeta;
  note: string;
  categories: readonly AboutSkillCategoryContent[];
}

export interface AboutPrincipleContent {
  id: PrincipleId;
  index: string;
  title: string;
  description: string;
}

export interface AboutPrinciplesContent {
  meta: AboutSectionMeta;
  items: readonly AboutPrincipleContent[];
}

export interface AboutToolCategoryContent {
  id: AboutToolCategoryId;
  index: string;
  title: string;
  description: string;
  items?: readonly string[];
  pendingLabel?: string;
}

export interface AboutToolsContent {
  meta: AboutSectionMeta;
  note: string;
  categories: readonly AboutToolCategoryContent[];
}

export interface AboutPageContent {
  hero: AboutHeroContent;
  intro: AboutIntroContent;
  skills: AboutSkillsContent;
  principles: AboutPrinciplesContent;
  tools: AboutToolsContent;
}

function readSectionMeta(t: MessageReader, key: string, index: string): AboutSectionMeta {
  return {
    index,
    eyebrow: requireString(t, `${key}.eyebrow`),
    title: requireString(t, `${key}.title`),
    description: readString(t, `${key}.description`),
  };
}

/**
 * Resolves localized About page copy into a typed view model. Categories and
 * list structures come from data modules; every visible string comes from the
 * message catalog.
 */
export async function getAboutPageContent(): Promise<AboutPageContent> {
  const pageT = asReader(await getTranslations("Pages.about"));
  const aboutT = asReader(await getTranslations("About"));

  const hero: AboutHeroContent = {
    eyebrow: requireString(pageT, "eyebrow"),
    titleLine1: requireString(pageT, "hero.titleLine1"),
    titleLine2: requireString(pageT, "hero.titleLine2"),
    positioning: requireString(pageT, "hero.positioning"),
    description: requireString(pageT, "hero.description"),
    primaryCta: requireString(pageT, "hero.primaryCta"),
    secondaryCta: requireString(pageT, "hero.secondaryCta"),
    placeholderNote: requireString(pageT, "hero.placeholderNote"),
    visual: {
      eyebrow: requireString(pageT, "hero.visual.eyebrow"),
      caption: requireString(pageT, "hero.visual.caption"),
      ariaLabel: requireString(pageT, "hero.visual.ariaLabel"),
      layers: requireStringList(pageT, "hero.visual.layers"),
    },
  };

  const intro: AboutIntroContent = {
    meta: readSectionMeta(pageT, "intro", "01"),
    note: requireString(pageT, "intro.note"),
    items: aboutIntroItems.map((item) => ({
      id: item.id,
      index: item.index,
      title: requireString(pageT, `intro.items.${item.id}.title`),
      description: requireString(pageT, `intro.items.${item.id}.description`),
    })),
  };

  const skills: AboutSkillsContent = {
    meta: readSectionMeta(pageT, "skills", "02"),
    note: requireString(pageT, "skills.note"),
    categories: aboutSkillCategories.map((category) => {
      const base = `skills.categories.${category.id}`;
      return {
        id: category.id,
        index: category.index,
        title: requireString(pageT, `${base}.title`),
        description: requireString(pageT, `${base}.description`),
        items: requireStringList(pageT, `${base}.items`),
      };
    }),
  };

  const principlesContent: AboutPrinciplesContent = {
    meta: readSectionMeta(pageT, "principles", "03"),
    items: principles.map((principle) => ({
      id: principle.id,
      index: principle.index,
      title: requireString(aboutT, `principles.${principle.id}.title`),
      description: requireString(aboutT, `principles.${principle.id}.description`),
    })),
  };

  const tools: AboutToolsContent = {
    meta: readSectionMeta(pageT, "tools", "04"),
    note: requireString(pageT, "tools.note"),
    categories: aboutToolCategories.map((category) => {
      const base = `tools.categories.${category.id}`;
      const items = readStringList(pageT, `${base}.items`);
      const pendingLabel = readString(pageT, `${base}.pendingLabel`);

      if (!items && !pendingLabel) {
        throw new Error(`Missing required localized about tool category content: ${base}`);
      }

      return {
        id: category.id,
        index: category.index,
        title: requireString(pageT, `${base}.title`),
        description: requireString(pageT, `${base}.description`),
        ...(items ? { items } : {}),
        ...(pendingLabel ? { pendingLabel } : {}),
      };
    }),
  };

  return {
    hero,
    intro,
    skills,
    principles: principlesContent,
    tools,
  };
}
