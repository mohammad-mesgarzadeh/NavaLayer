export const principleIds = ["clarity", "craft", "accessibility", "bilingual"] as const;

export type PrincipleId = (typeof principleIds)[number];

export interface Principle {
  id: PrincipleId;
  index: string;
}

/** Working principles shown on the About page; copy lives in messages/*.json. */
export const principles: readonly Principle[] = [
  { id: "clarity", index: "01" },
  { id: "craft", index: "02" },
  { id: "accessibility", index: "03" },
  { id: "bilingual", index: "04" },
];
