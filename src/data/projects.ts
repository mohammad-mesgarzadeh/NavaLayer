export const projectVisuals = ["grid", "arc", "layers", "orbit"] as const;
export type ProjectVisual = (typeof projectVisuals)[number];

export type ProjectAccent = "accent" | "secondary" | "duo" | "neutral";

export const projectCategoryIds = ["web-design", "ui-ux", "frontend", "full-stack"] as const;
export type ProjectCategoryId = (typeof projectCategoryIds)[number];

export const projectSlugs = [
  "placeholder-01",
  "placeholder-02",
  "placeholder-03",
  "placeholder-04",
] as const;
export type ProjectSlug = (typeof projectSlugs)[number];

export interface Project {
  slug: ProjectSlug;
  index: string;
  categoryId: ProjectCategoryId;
  visual: ProjectVisual;
  accent: ProjectAccent;
  /** Sample stack values — placeholder content until real projects are added. */
  stack: readonly string[];
  /** Only set once a real project year is confirmed. */
  year?: string;
  featured: boolean;
}

/**
 * PLACEHOLDER projects.
 * These entries exist only to build and validate the portfolio system.
 * No real client, outcome, testimonial, or result is represented.
 */
export const projects: readonly Project[] = [
  {
    slug: "placeholder-01",
    index: "01",
    categoryId: "web-design",
    visual: "grid",
    accent: "accent",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    featured: true,
  },
  {
    slug: "placeholder-02",
    index: "02",
    categoryId: "ui-ux",
    visual: "arc",
    accent: "secondary",
    stack: ["Figma", "Design Tokens", "Prototyping"],
    featured: true,
  },
  {
    slug: "placeholder-03",
    index: "03",
    categoryId: "frontend",
    visual: "layers",
    accent: "duo",
    stack: ["React", "Motion", "Accessibility"],
    featured: true,
  },
  {
    slug: "placeholder-04",
    index: "04",
    categoryId: "full-stack",
    visual: "orbit",
    accent: "neutral",
    stack: ["Node.js", "API Design", "Testing"],
    featured: false,
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: ProjectSlug): Project | undefined {
  const currentIndex = projects.findIndex((project) => project.slug === slug);
  if (currentIndex === -1) {
    return undefined;
  }
  return projects[(currentIndex + 1) % projects.length];
}

/** Categories in display order that are actually represented in the data. */
export const availableProjectCategories: readonly ProjectCategoryId[] = projectCategoryIds.filter(
  (categoryId) => projects.some((project) => project.categoryId === categoryId),
);

export const featuredProjects = projects.filter((project) => project.featured);
