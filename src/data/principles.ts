export const principleIds = [
  "clarity",
  "craft",
  "maintainability",
  "performance",
  "accessibility",
  "bilingual",
] as const;

export type PrincipleId = (typeof principleIds)[number];

export interface Principle {
  id: PrincipleId;
  index: string;
}

/** Working principles shown on the About page; copy lives in messages/*.json. */
export const principles: readonly Principle[] = principleIds.map((id, position) => ({
  id,
  index: String(position + 1).padStart(2, "0"),
}));
