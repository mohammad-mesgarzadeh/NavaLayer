import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { locales } from "@/i18n/config";
import { getProjectBySlug, projectSlugs } from "@/data/projects";
import { ProjectDetails } from "@/features/portfolio/components/project-details";
import { buildMetadata } from "@/lib/metadata";

interface ProjectPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    projectSlugs.map((slug) => ({
      locale,
      slug,
    })),
  );
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {};
  }

  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "Projects" });

  return buildMetadata({
    locale,
    title: t(`items.${project.slug}.title`),
    description: t(`items.${project.slug}.summary`),
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <ProjectDetails project={project} />;
}
