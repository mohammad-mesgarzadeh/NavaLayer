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

export const designProcessStageIds = [
  "research",
  "information-architecture",
  "wireframes",
  "ui-design",
  "design-decisions",
] as const;
export type DesignProcessStageId = (typeof designProcessStageIds)[number];

export const developmentProcessStageIds = [
  "frontend-architecture",
  "component-strategy",
  "responsive-implementation",
  "technology-choices",
  "technical-decisions",
] as const;
export type DevelopmentProcessStageId = (typeof developmentProcessStageIds)[number];

export const galleryKinds = ["desktop", "mobile", "detail", "design-system"] as const;
export type GalleryKind = (typeof galleryKinds)[number];

export interface ProjectGalleryImage {
  src: string;
  width: number;
  height: number;
}

export interface ProjectGalleryItem {
  /** Stable id; localized title, caption, and alt live under Projects.items.<slug>.gallery.items.<id>. */
  id: string;
  kind: GalleryKind;
  /** Abstract artwork used when no real supplied `image` exists. */
  visual: ProjectVisual;
  accent: ProjectAccent;
  /** Real supplied project image. Omit to render clearly labeled abstract placeholder artwork. */
  image?: ProjectGalleryImage;
}

export interface Project {
  slug: ProjectSlug;
  index: string;
  categoryId: ProjectCategoryId;
  visual: ProjectVisual;
  accent: ProjectAccent;
  /** Sample stack values — placeholder content until real projects are added. */
  stack: readonly string[];
  /** Verified technologies; omit to fall back to the labeled sample stack. */
  technologies?: readonly string[];
  /** Only set once a real project year is confirmed. */
  year?: string;
  featured: boolean;
  /** True while the project only contains sample/placeholder case-study content. */
  isPlaceholder: boolean;
  /** Verified objectives copy lives under Projects.items.<slug>.objectives. */
  objectives?: boolean;
  /** Verified role copy lives under Projects.items.<slug>.role. */
  role?: boolean;
  /** Verified challenge copy lives under Projects.items.<slug>.challenge. */
  challenge?: boolean;
  /** Only list stages that are relevant and have localized copy for this project. */
  designProcess?: readonly DesignProcessStageId[];
  /** Only list stages that are relevant and have localized copy for this project. */
  developmentProcess?: readonly DevelopmentProcessStageId[];
  /** Gallery entries; omit to hide the gallery section. */
  gallery?: readonly ProjectGalleryItem[];
  /** Verified deliverables copy lives under Projects.items.<slug>.finalResult.deliverables. */
  deliverables?: boolean;
  /** Confirmed outcomes copy lives under Projects.items.<slug>.finalResult.outcomes. */
  outcomes?: boolean;
  /** Verified external project URL; omit when no public link exists. */
  externalUrl?: string;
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
    isPlaceholder: true,
    objectives: true,
    role: true,
    challenge: true,
    designProcess: [
      "research",
      "information-architecture",
      "wireframes",
      "ui-design",
      "design-decisions",
    ],
    developmentProcess: ["component-strategy", "responsive-implementation", "technology-choices"],
    gallery: [
      { id: "web-desktop", kind: "desktop", visual: "grid", accent: "accent" },
      { id: "web-mobile", kind: "mobile", visual: "arc", accent: "secondary" },
      { id: "web-detail", kind: "detail", visual: "orbit", accent: "accent" },
      { id: "web-system", kind: "design-system", visual: "layers", accent: "duo" },
    ],
    deliverables: true,
  },
  {
    slug: "placeholder-02",
    index: "02",
    categoryId: "ui-ux",
    visual: "arc",
    accent: "secondary",
    stack: ["Figma", "Design Tokens", "Prototyping"],
    featured: true,
    isPlaceholder: true,
    objectives: true,
    role: true,
    challenge: true,
    designProcess: [
      "research",
      "information-architecture",
      "wireframes",
      "ui-design",
      "design-decisions",
    ],
    gallery: [
      { id: "ux-desktop", kind: "desktop", visual: "arc", accent: "secondary" },
      { id: "ux-mobile", kind: "mobile", visual: "grid", accent: "accent" },
      { id: "ux-flows", kind: "detail", visual: "layers", accent: "secondary" },
      { id: "ux-system", kind: "design-system", visual: "orbit", accent: "duo" },
    ],
    deliverables: true,
  },
  {
    slug: "placeholder-03",
    index: "03",
    categoryId: "frontend",
    visual: "layers",
    accent: "duo",
    stack: ["React", "Motion", "Accessibility"],
    featured: true,
    isPlaceholder: true,
    objectives: true,
    role: true,
    challenge: true,
    developmentProcess: [
      "frontend-architecture",
      "component-strategy",
      "responsive-implementation",
      "technology-choices",
      "technical-decisions",
    ],
    gallery: [
      { id: "fe-desktop", kind: "desktop", visual: "layers", accent: "duo" },
      { id: "fe-mobile", kind: "mobile", visual: "orbit", accent: "accent" },
      { id: "fe-component", kind: "detail", visual: "grid", accent: "secondary" },
      { id: "fe-system", kind: "design-system", visual: "arc", accent: "duo" },
    ],
    deliverables: true,
  },
  {
    slug: "placeholder-04",
    index: "04",
    categoryId: "full-stack",
    visual: "orbit",
    accent: "neutral",
    stack: ["Node.js", "API Design", "Testing"],
    featured: false,
    isPlaceholder: true,
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export interface AdjacentProjects {
  previous: Project | undefined;
  next: Project | undefined;
}

export function getAdjacentProjects(slug: ProjectSlug): AdjacentProjects {
  const currentIndex = projects.findIndex((project) => project.slug === slug);
  if (currentIndex === -1 || projects.length < 2) {
    return { previous: undefined, next: undefined };
  }
  const total = projects.length;
  return {
    previous: projects[(currentIndex - 1 + total) % total],
    next: projects[(currentIndex + 1) % total],
  };
}

export function getNextProject(slug: ProjectSlug): Project | undefined {
  return getAdjacentProjects(slug).next;
}

export function getPreviousProject(slug: ProjectSlug): Project | undefined {
  return getAdjacentProjects(slug).previous;
}

/** Verified technologies when present; otherwise the labeled sample stack. */
export function getProjectTechnologies(project: Project): readonly string[] {
  return project.technologies && project.technologies.length > 0
    ? project.technologies
    : project.stack;
}

/** Categories in display order that are actually represented in the data. */
export const availableProjectCategories: readonly ProjectCategoryId[] = projectCategoryIds.filter(
  (categoryId) => projects.some((project) => project.categoryId === categoryId),
);

export const featuredProjects = projects.filter((project) => project.featured);
