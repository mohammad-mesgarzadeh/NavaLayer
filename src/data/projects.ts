export const projectVisuals = ["grid", "arc", "layers", "orbit"] as const;
export type ProjectVisual = (typeof projectVisuals)[number];

export type ProjectAccent = "accent" | "secondary" | "duo" | "neutral";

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
  visual: ProjectVisual;
  accent: ProjectAccent;
  /** Sample stack values — placeholder content until real projects are added. */
  stack: readonly string[];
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
    visual: "grid",
    accent: "accent",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    featured: true,
  },
  {
    slug: "placeholder-02",
    index: "02",
    visual: "arc",
    accent: "secondary",
    stack: ["Figma", "Design Tokens", "Prototyping"],
    featured: true,
  },
  {
    slug: "placeholder-03",
    index: "03",
    visual: "layers",
    accent: "duo",
    stack: ["React", "Motion", "Accessibility"],
    featured: true,
  },
  {
    slug: "placeholder-04",
    index: "04",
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

export const featuredProjects = projects.filter((project) => project.featured);
