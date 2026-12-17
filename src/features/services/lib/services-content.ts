import { getTranslations } from "next-intl/server";

import {
  serviceFaqItems,
  serviceProcessSteps,
  serviceStackCategories,
  services,
  type ServiceFaqId,
  type ServiceId,
  type ServiceProcessStepId,
  type ServiceStackCategoryId,
} from "@/data/services";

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
    throw new Error(`Missing required localized services message: ${key}`);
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
    throw new Error(`Missing required localized services message list: ${key}`);
  }
  return value;
}

export interface ServiceSectionMeta {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export interface ServicesHeroContent {
  eyebrow: string;
  headlineLine1: string;
  headlineLine2: string;
  supportingTitle: string;
  description: string;
  primaryCta: string;
  secondaryCta: string;
  visual: {
    eyebrow: string;
    caption: string;
    ariaLabel: string;
    layers: readonly string[];
  };
}

export interface ServiceContentItem {
  id: ServiceId;
  index: string;
  title: string;
  description: string;
  problems?: readonly string[];
  scope?: readonly string[];
  deliverables?: readonly string[];
  technologies?: readonly string[];
}

export interface ServicesOverviewContent {
  meta: ServiceSectionMeta;
  linkLabel: string;
}

export interface ServicesDetailsContent {
  meta: ServiceSectionMeta;
  problemsTitle: string;
  scopeTitle: string;
  deliverablesTitle: string;
  technologiesTitle: string;
  ctaLabel: string;
}

export interface ServicesProcessStepContent {
  id: ServiceProcessStepId;
  index: string;
  title: string;
  description: string;
}

export interface ServicesProcessContent {
  meta: ServiceSectionMeta;
  listLabel: string;
  items: readonly ServicesProcessStepContent[];
}

export interface ServicesStackCategoryContent {
  id: ServiceStackCategoryId;
  index: string;
  title: string;
  description: string;
  items?: readonly string[];
  pendingLabel?: string;
}

export interface ServicesStackContent {
  meta: ServiceSectionMeta;
  note: string;
  categories: readonly ServicesStackCategoryContent[];
}

export interface ServicesFaqItemContent {
  id: ServiceFaqId;
  index: string;
  question: string;
  answer: string;
}

export interface ServicesFaqContent {
  meta: ServiceSectionMeta;
  items: readonly ServicesFaqItemContent[];
}

export interface ServicesPageContent {
  hero: ServicesHeroContent;
  services: readonly ServiceContentItem[];
  overview: ServicesOverviewContent;
  details: ServicesDetailsContent;
  process: ServicesProcessContent;
  stack: ServicesStackContent;
  faq: ServicesFaqContent;
}

function readSectionMeta(t: MessageReader, key: string, index: string): ServiceSectionMeta {
  return {
    index,
    eyebrow: requireString(t, `${key}.eyebrow`),
    title: requireString(t, `${key}.title`),
    description: readString(t, `${key}.description`),
  };
}

/**
 * Resolves localized Services page copy into a typed view model. Optional
 * blocks are only included when their localized content exists, so empty
 * lists or missing translations never produce hollow sections.
 */
export async function getServicesPageContent(): Promise<ServicesPageContent> {
  const pageT = asReader(await getTranslations("Pages.services"));
  const servicesT = asReader(await getTranslations("Services"));

  const visualLayers = requireStringList(pageT, "hero.visual.layers");

  const hero: ServicesHeroContent = {
    eyebrow: requireString(pageT, "eyebrow"),
    headlineLine1: requireString(pageT, "hero.headlineLine1"),
    headlineLine2: requireString(pageT, "hero.headlineLine2"),
    supportingTitle: requireString(pageT, "title"),
    description: requireString(pageT, "description"),
    primaryCta: requireString(pageT, "hero.primaryCta"),
    secondaryCta: requireString(pageT, "hero.secondaryCta"),
    visual: {
      eyebrow: requireString(pageT, "hero.visual.eyebrow"),
      caption: requireString(pageT, "hero.visual.caption"),
      ariaLabel: requireString(pageT, "hero.visual.ariaLabel"),
      layers: visualLayers,
    },
  };

  const resolvedServices: ServiceContentItem[] = services.map((service) => {
    const base = `items.${service.id}`;
    const problems = readStringList(servicesT, `${base}.problems`);
    const scope = readStringList(servicesT, `${base}.scope`);
    const deliverables = readStringList(servicesT, `${base}.deliverables`);
    const technologies = readStringList(servicesT, `${base}.technologies`);

    return {
      id: service.id,
      index: service.index,
      title: requireString(servicesT, `${base}.title`),
      description: requireString(servicesT, `${base}.description`),
      ...(problems ? { problems } : {}),
      ...(scope ? { scope } : {}),
      ...(deliverables ? { deliverables } : {}),
      ...(technologies ? { technologies } : {}),
    };
  });

  const overview: ServicesOverviewContent = {
    meta: readSectionMeta(pageT, "overview", "01"),
    linkLabel: requireString(pageT, "overview.linkLabel"),
  };

  const details: ServicesDetailsContent = {
    meta: readSectionMeta(pageT, "details", "02"),
    problemsTitle: requireString(pageT, "details.problemsTitle"),
    scopeTitle: requireString(pageT, "details.scopeTitle"),
    deliverablesTitle: requireString(pageT, "details.deliverablesTitle"),
    technologiesTitle: requireString(pageT, "details.technologiesTitle"),
    ctaLabel: requireString(servicesT, "detail.cta"),
  };

  const processItems: ServicesProcessStepContent[] = serviceProcessSteps.map((step) => ({
    id: step.id,
    index: step.index,
    title: requireString(pageT, `process.items.${step.id}.title`),
    description: requireString(pageT, `process.items.${step.id}.description`),
  }));

  const process: ServicesProcessContent = {
    meta: readSectionMeta(pageT, "process", "03"),
    listLabel: requireString(pageT, "process.listLabel"),
    items: processItems,
  };

  const stackCategories: ServicesStackCategoryContent[] = serviceStackCategories.map((category) => {
    const base = `stack.categories.${category.id}`;
    const items = readStringList(pageT, `${base}.items`);
    const pendingLabel = readString(pageT, `${base}.pendingLabel`);

    if (!items && !pendingLabel) {
      throw new Error(`Missing required localized services stack content: ${base}`);
    }

    return {
      id: category.id,
      index: category.index,
      title: requireString(pageT, `${base}.title`),
      description: requireString(pageT, `${base}.description`),
      ...(items ? { items } : {}),
      ...(pendingLabel ? { pendingLabel } : {}),
    };
  });

  const stack: ServicesStackContent = {
    meta: readSectionMeta(pageT, "stack", "04"),
    note: requireString(pageT, "stack.note"),
    categories: stackCategories,
  };

  const faqItems: ServicesFaqItemContent[] = serviceFaqItems.map((item) => ({
    id: item.id,
    index: item.index,
    question: requireString(pageT, `faq.items.${item.id}.question`),
    answer: requireString(pageT, `faq.items.${item.id}.answer`),
  }));

  const faq: ServicesFaqContent = {
    meta: readSectionMeta(pageT, "faq", "05"),
    items: faqItems,
  };

  return {
    hero,
    services: resolvedServices,
    overview,
    details,
    process,
    stack,
    faq,
  };
}
