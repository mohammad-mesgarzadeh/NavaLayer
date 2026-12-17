import { getTranslations } from "next-intl/server";

import {
  getAdjacentProjects,
  getProjectTechnologies,
  type GalleryKind,
  type Project,
  type ProjectAccent,
  type ProjectGalleryImage,
  type ProjectSlug,
  type ProjectVisual,
} from "@/data/projects";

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
    throw new Error(`Missing required localized project message: ${key}`);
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
    throw new Error(`Missing required localized project message list: ${key}`);
  }
  return value;
}

function isSafeExternalUrl(value: string | undefined): value is string {
  if (!value) {
    return false;
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export interface CaseStudySectionMeta {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  sampleLabel?: string;
}

export interface CaseStudyHeroContent {
  slug: ProjectSlug;
  index: string;
  title: string;
  category: string;
  summary: string;
  isPlaceholder: boolean;
  placeholderBadge?: string;
  placeholderNotice?: string;
  backToWorkLabel: string;
  caseStudyLabel: string;
  categoryLabel: string;
  yearLabel: string;
  year?: string;
  technologiesLabel: string;
  technologies: readonly string[];
  visual: ProjectVisual;
  accent: ProjectAccent;
  visualAlt: string;
  visualCaption: string;
}

export interface CaseStudyOverviewContent {
  meta: CaseStudySectionMeta;
  background: string;
  approach: { title: string; body: string };
  objectives?: { title: string; items: readonly string[] };
  scope: { title: string; items: readonly string[] };
  role?: { title: string; body: string };
  incompleteNotice?: string;
}

export interface CaseStudyListBlock {
  label: string;
  items: readonly string[];
}

export interface CaseStudyChallengeContent extends CaseStudySectionMeta {
  problemLabel: string;
  problem: string;
  userNeeds?: CaseStudyListBlock;
  constraints?: CaseStudyListBlock;
  mainChallenges?: CaseStudyListBlock;
}

export interface CaseStudyStage {
  id: string;
  index: string;
  title: string;
  body: string;
}

export interface CaseStudyProcessContent extends CaseStudySectionMeta {
  id: "design-process" | "development-process";
  listLabel: string;
  stages: readonly CaseStudyStage[];
}

export interface ResolvedGalleryItem {
  id: string;
  kind: GalleryKind;
  kindLabel: string;
  title: string;
  caption: string;
  alt: string;
  visual: ProjectVisual;
  accent: ProjectAccent;
  image?: ProjectGalleryImage;
  placeholder: boolean;
}

export interface CaseStudyGalleryContent extends CaseStudySectionMeta {
  id: "project-gallery";
  items: readonly ResolvedGalleryItem[];
  placeholderNotice?: string;
  labels: {
    placeholderLabel: string;
    openLabel: string;
    closeLabel: string;
    previousLabel: string;
    nextLabel: string;
  };
}

export interface CaseStudyResultContent extends CaseStudySectionMeta {
  deliverables?: { title: string; items: readonly string[] };
  outcomes?: { title: string; items: readonly string[] };
  externalLink?: { label: string; url: string };
  emptyNotice?: string;
}

export interface CaseStudyNavigationProject {
  slug: ProjectSlug;
  index: string;
  title: string;
  category: string;
}

export interface CaseStudyNavigationContent {
  ariaLabel: string;
  eyebrow: string;
  previousLabel: string;
  nextLabel: string;
  backToWorkLabel: string;
  previous?: CaseStudyNavigationProject;
  next?: CaseStudyNavigationProject;
}

export interface CaseStudyViewModel {
  hero: CaseStudyHeroContent;
  overview: CaseStudyOverviewContent;
  challenge?: CaseStudyChallengeContent;
  designProcess?: CaseStudyProcessContent;
  developmentProcess?: CaseStudyProcessContent;
  gallery?: CaseStudyGalleryContent;
  result?: CaseStudyResultContent;
  navigation: CaseStudyNavigationContent;
}

/**
 * Resolves localized project copy from messages into a view model for the
 * case-study page. Optional sections are included only when both project data
 * and localized copy exist, so missing content never renders an empty section.
 */
export async function getCaseStudyViewModel(project: Project): Promise<CaseStudyViewModel> {
  const projectsT = asReader(await getTranslations("Projects"));
  const commonT = asReader(await getTranslations("Common"));

  const base = `items.${project.slug}`;
  const detail = "detail";

  const sampleLabel = project.isPlaceholder ? readString(commonT, "sampleContent") : undefined;
  const backToWorkLabel = requireString(commonT, "backToWork");

  const title = requireString(projectsT, `${base}.title`);
  const category = requireString(projectsT, `${base}.category`);
  const summary = requireString(projectsT, `${base}.summary`);
  const overviewText = requireString(projectsT, `${base}.overview`);
  const approachText = requireString(projectsT, `${base}.approach`);
  const scopeItems = requireStringList(projectsT, `${base}.scope`);
  const heroVisualAlt = requireString(projectsT, `${base}.heroVisualAlt`);
  const visualCaption = requireString(
    projectsT,
    `${detail}.${project.isPlaceholder ? "placeholderVisualCaption" : "visualCaption"}`,
  );

  const technologies = getProjectTechnologies(project);
  const usesVerifiedTechnologies = Boolean(project.technologies && project.technologies.length > 0);

  const hero: CaseStudyHeroContent = {
    slug: project.slug,
    index: project.index,
    title,
    category,
    summary,
    isPlaceholder: project.isPlaceholder,
    placeholderBadge: project.isPlaceholder
      ? requireString(projectsT, "placeholderBadge")
      : undefined,
    placeholderNotice: project.isPlaceholder
      ? requireString(projectsT, `${detail}.placeholderNotice`)
      : undefined,
    backToWorkLabel,
    caseStudyLabel: requireString(projectsT, `${detail}.caseStudyLabel`),
    categoryLabel: requireString(projectsT, `${detail}.meta.category`),
    yearLabel: requireString(projectsT, `${detail}.meta.year`),
    year: project.year,
    technologiesLabel: requireString(
      projectsT,
      `${detail}.${usesVerifiedTechnologies ? "technologiesTitle" : "stackTitle"}`,
    ),
    technologies,
    visual: project.visual,
    accent: project.accent,
    visualAlt: heroVisualAlt,
    visualCaption,
  };

  let sectionNumber = 0;
  const nextIndex = () => String(++sectionNumber).padStart(2, "0");

  const readMeta = (
    key: "overview" | "challenge" | "designProcess" | "developmentProcess" | "gallery" | "result",
    descriptionOverride?: string,
  ): CaseStudySectionMeta => {
    const meta: CaseStudySectionMeta = {
      index: nextIndex(),
      eyebrow: requireString(projectsT, `${detail}.${key}.eyebrow`),
      title: requireString(projectsT, `${detail}.${key}.title`),
      description: descriptionOverride ?? readString(projectsT, `${detail}.${key}.description`),
    };
    if (sampleLabel) {
      meta.sampleLabel = sampleLabel;
    }
    return meta;
  };

  const hasDetailedSections = Boolean(
    project.challenge ||
    project.designProcess?.length ||
    project.developmentProcess?.length ||
    project.gallery?.length ||
    project.deliverables ||
    project.outcomes ||
    isSafeExternalUrl(project.externalUrl),
  );

  const objectivesItems = project.objectives
    ? readStringList(projectsT, `${base}.objectives`)
    : undefined;
  const roleText = project.role ? readString(projectsT, `${base}.role`) : undefined;

  const overview: CaseStudyOverviewContent = {
    meta: readMeta("overview"),
    background: overviewText,
    approach: {
      title: requireString(projectsT, `${detail}.overview.approachTitle`),
      body: approachText,
    },
    objectives: objectivesItems
      ? {
          title: requireString(projectsT, `${detail}.overview.objectivesTitle`),
          items: objectivesItems,
        }
      : undefined,
    scope: {
      title: requireString(projectsT, `${detail}.overview.scopeTitle`),
      items: scopeItems,
    },
    role: roleText
      ? {
          title: requireString(projectsT, `${detail}.overview.roleTitle`),
          body: roleText,
        }
      : undefined,
    incompleteNotice:
      !hasDetailedSections && project.isPlaceholder
        ? requireString(projectsT, `${detail}.overview.incompleteNotice`)
        : undefined,
  };

  let challenge: CaseStudyChallengeContent | undefined;
  if (project.challenge) {
    const challengeBase = `${base}.challenge`;
    const problem = readString(projectsT, `${challengeBase}.problem`);
    if (problem) {
      const userNeeds = readStringList(projectsT, `${challengeBase}.userNeeds`);
      const constraints = readStringList(projectsT, `${challengeBase}.constraints`);
      const mainChallenges = readStringList(projectsT, `${challengeBase}.mainChallenges`);
      challenge = {
        ...readMeta("challenge"),
        problemLabel: requireString(projectsT, `${detail}.challenge.problemLabel`),
        problem,
        userNeeds: userNeeds
          ? {
              label: requireString(projectsT, `${detail}.challenge.userNeedsLabel`),
              items: userNeeds,
            }
          : undefined,
        constraints: constraints
          ? {
              label: requireString(projectsT, `${detail}.challenge.constraintsLabel`),
              items: constraints,
            }
          : undefined,
        mainChallenges: mainChallenges
          ? {
              label: requireString(projectsT, `${detail}.challenge.mainChallengesLabel`),
              items: mainChallenges,
            }
          : undefined,
      };
    }
  }

  const resolveProcess = (
    kind: "designProcess" | "developmentProcess",
    stageIds: readonly string[] | undefined,
  ): CaseStudyProcessContent | undefined => {
    if (!stageIds || stageIds.length === 0) {
      return undefined;
    }

    const rawStages: Array<{ id: string; title: string; body: string }> = [];
    for (const stageId of stageIds) {
      const stageBase = `${base}.${kind}.stages.${stageId}`;
      const stageTitle = readString(projectsT, `${stageBase}.title`);
      const stageBody = readString(projectsT, `${stageBase}.body`);
      if (stageTitle && stageBody) {
        rawStages.push({ id: stageId, title: stageTitle, body: stageBody });
      }
    }

    if (rawStages.length === 0) {
      return undefined;
    }

    const id = kind === "designProcess" ? "design-process" : "development-process";
    return {
      ...readMeta(kind),
      id,
      listLabel: requireString(projectsT, `${detail}.${kind}.listLabel`),
      stages: rawStages.map((stage, index) => ({
        ...stage,
        index: String(index + 1).padStart(2, "0"),
      })),
    };
  };

  const designProcess = resolveProcess("designProcess", project.designProcess);
  const developmentProcess = resolveProcess("developmentProcess", project.developmentProcess);

  let gallery: CaseStudyGalleryContent | undefined;
  if (project.gallery && project.gallery.length > 0) {
    const resolvedItems: ResolvedGalleryItem[] = [];
    for (const item of project.gallery) {
      const itemBase = `${base}.gallery.items.${item.id}`;
      const itemTitle = readString(projectsT, `${itemBase}.title`);
      const itemCaption = readString(projectsT, `${itemBase}.caption`);
      const itemAlt = readString(projectsT, `${itemBase}.alt`);
      if (!itemTitle || !itemCaption || !itemAlt) {
        continue;
      }
      resolvedItems.push({
        id: item.id,
        kind: item.kind,
        kindLabel: requireString(projectsT, `${detail}.gallery.kindLabels.${item.kind}`),
        title: itemTitle,
        caption: itemCaption,
        alt: itemAlt,
        visual: item.visual,
        accent: item.accent,
        image: item.image,
        placeholder: !item.image,
      });
    }

    if (resolvedItems.length > 0) {
      gallery = {
        ...readMeta(
          "gallery",
          readString(projectsT, `${base}.gallery.intro`) ??
            requireString(projectsT, `${detail}.gallery.description`),
        ),
        id: "project-gallery",
        items: resolvedItems,
        placeholderNotice: resolvedItems.some((item) => item.placeholder)
          ? requireString(projectsT, `${detail}.gallery.placeholderNotice`)
          : undefined,
        labels: {
          placeholderLabel: requireString(projectsT, `${detail}.gallery.placeholderLabel`),
          openLabel: requireString(projectsT, `${detail}.gallery.openLabel`),
          closeLabel: requireString(projectsT, `${detail}.gallery.closeLabel`),
          previousLabel: requireString(projectsT, `${detail}.gallery.previousLabel`),
          nextLabel: requireString(projectsT, `${detail}.gallery.nextLabel`),
        },
      };
    }
  }

  let result: CaseStudyResultContent | undefined;
  {
    const deliverables = project.deliverables
      ? readStringList(projectsT, `${base}.finalResult.deliverables`)
      : undefined;
    const outcomes = project.outcomes
      ? readStringList(projectsT, `${base}.finalResult.outcomes`)
      : undefined;
    const externalUrl = isSafeExternalUrl(project.externalUrl) ? project.externalUrl : undefined;

    if (deliverables || outcomes || externalUrl) {
      result = {
        ...readMeta("result"),
        deliverables: deliverables
          ? {
              title: requireString(
                projectsT,
                `${detail}.result.${
                  project.isPlaceholder ? "sampleDeliverablesTitle" : "deliverablesTitle"
                }`,
              ),
              items: deliverables,
            }
          : undefined,
        outcomes: outcomes
          ? {
              title: requireString(projectsT, `${detail}.result.outcomesTitle`),
              items: outcomes,
            }
          : undefined,
        externalLink: externalUrl
          ? {
              label: requireString(projectsT, `${detail}.result.externalLabel`),
              url: externalUrl,
            }
          : undefined,
        emptyNotice:
          !outcomes && !externalUrl
            ? requireString(
                projectsT,
                `${detail}.result.${
                  project.isPlaceholder ? "placeholderEmptyNotice" : "emptyNotice"
                }`,
              )
            : undefined,
      };
    }
  }

  const adjacent = getAdjacentProjects(project.slug);
  const resolveNavProject = (
    target: Project | undefined,
  ): CaseStudyNavigationProject | undefined => {
    if (!target) {
      return undefined;
    }
    return {
      slug: target.slug,
      index: target.index,
      title: requireString(projectsT, `items.${target.slug}.title`),
      category: requireString(projectsT, `items.${target.slug}.category`),
    };
  };

  const navigation: CaseStudyNavigationContent = {
    ariaLabel: requireString(projectsT, `${detail}.navigation.ariaLabel`),
    eyebrow: requireString(projectsT, `${detail}.navigation.eyebrow`),
    previousLabel: requireString(projectsT, `${detail}.navigation.previousLabel`),
    nextLabel: requireString(projectsT, `${detail}.navigation.nextLabel`),
    backToWorkLabel,
    previous: resolveNavProject(adjacent.previous),
    next: resolveNavProject(adjacent.next),
  };

  return {
    hero,
    overview,
    challenge,
    designProcess,
    developmentProcess,
    gallery,
    result,
    navigation,
  };
}
