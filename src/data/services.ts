export const serviceIds = [
  "web-design",
  "ui-ux-design",
  "frontend-development",
  "backend-development",
  "software-engineering",
] as const;

export type ServiceId = (typeof serviceIds)[number];

export interface Service {
  id: ServiceId;
  index: string;
}

export const services: readonly Service[] = [
  { id: "web-design", index: "01" },
  { id: "ui-ux-design", index: "02" },
  { id: "frontend-development", index: "03" },
  { id: "backend-development", index: "04" },
  { id: "software-engineering", index: "05" },
];

export const serviceProcessStepIds = [
  "discovery",
  "strategy",
  "design",
  "development",
  "testing",
  "delivery",
] as const;

export type ServiceProcessStepId = (typeof serviceProcessStepIds)[number];

export interface ServiceProcessStep {
  id: ServiceProcessStepId;
  index: string;
}

/** Six-stage project process shown on the Services page. */
export const serviceProcessSteps: readonly ServiceProcessStep[] = serviceProcessStepIds.map(
  (id, position) => ({
    id,
    index: String(position + 1).padStart(2, "0"),
  }),
);

export const serviceStackCategoryIds = ["frontend", "design", "backend"] as const;

export type ServiceStackCategoryId = (typeof serviceStackCategoryIds)[number];

export interface ServiceStackCategory {
  id: ServiceStackCategoryId;
  index: string;
}

/** Stack groups are ordered here; localized labels and item lists live in messages. */
export const serviceStackCategories: readonly ServiceStackCategory[] = serviceStackCategoryIds.map(
  (id, position) => ({
    id,
    index: String(position + 1).padStart(2, "0"),
  }),
);

export const serviceFaqIds = [
  "workflow",
  "scope",
  "responsive",
  "languages",
  "revisions",
  "backend",
  "delivery",
] as const;

export type ServiceFaqId = (typeof serviceFaqIds)[number];

export interface ServiceFaqItem {
  id: ServiceFaqId;
  index: string;
}

export const serviceFaqItems: readonly ServiceFaqItem[] = serviceFaqIds.map((id, position) => ({
  id,
  index: String(position + 1).padStart(2, "0"),
}));
