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
