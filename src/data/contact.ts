export const contactInfoDetailIds = ["languages", "availability"] as const;

export type ContactInfoDetailId = (typeof contactInfoDetailIds)[number];

export interface ContactInfoDetail {
  id: ContactInfoDetailId;
  index: string;
}

/** Contact context rows; localized copy lives in messages/*.json. */
export const contactInfoDetails: readonly ContactInfoDetail[] = contactInfoDetailIds.map(
  (id, position) => ({
    id,
    index: String(position + 1).padStart(2, "0"),
  }),
);
