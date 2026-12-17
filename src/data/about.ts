export const aboutIntroItemIds = ["who", "what", "approach", "focus"] as const;

export type AboutIntroItemId = (typeof aboutIntroItemIds)[number];

export interface AboutIntroItem {
  id: AboutIntroItemId;
  index: string;
}

export const aboutIntroItems: readonly AboutIntroItem[] = aboutIntroItemIds.map((id, position) => ({
  id,
  index: String(position + 1).padStart(2, "0"),
}));

export const aboutSkillCategoryIds = [
  "ui-ux-design",
  "frontend-development",
  "backend-development",
  "creative-development",
  "software-engineering",
] as const;

export type AboutSkillCategoryId = (typeof aboutSkillCategoryIds)[number];

export interface AboutSkillCategory {
  id: AboutSkillCategoryId;
  index: string;
}

export const aboutSkillCategories: readonly AboutSkillCategory[] = aboutSkillCategoryIds.map(
  (id, position) => ({
    id,
    index: String(position + 1).padStart(2, "0"),
  }),
);

export const aboutToolCategoryIds = [
  "design",
  "frontend",
  "interaction",
  "quality",
  "backend",
] as const;

export type AboutToolCategoryId = (typeof aboutToolCategoryIds)[number];

export interface AboutToolCategory {
  id: AboutToolCategoryId;
  index: string;
}

export const aboutToolCategories: readonly AboutToolCategory[] = aboutToolCategoryIds.map(
  (id, position) => ({
    id,
    index: String(position + 1).padStart(2, "0"),
  }),
);
