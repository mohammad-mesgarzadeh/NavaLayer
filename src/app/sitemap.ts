import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { projects } from "@/data/projects";
import { defaultLocale, locales } from "@/i18n/config";

const staticPaths = ["/", "/work", "/services", "/about", "/contact"] as const;

function absoluteUrl(locale: string, path: string): string {
  const suffix = path === "/" ? "" : path;
  return `${siteConfig.url}/${locale}${suffix}`;
}

function languageAlternates(path: string): Record<string, string> {
  const suffix = path === "/" ? "" : path;
  const alternates: Record<string, string> = {};

  for (const locale of locales) {
    alternates[locale] = `${siteConfig.url}/${locale}${suffix}`;
  }
  alternates["x-default"] = `${siteConfig.url}/${defaultLocale}${suffix}`;

  return alternates;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: string[] = [
    ...staticPaths,
    ...projects.map((project) => `/projects/${project.slug}`),
  ];

  return locales.flatMap((locale) =>
    paths.map((path) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : path.startsWith("/projects/") ? 0.6 : 0.8,
      alternates: {
        languages: languageAlternates(path),
      },
    })),
  );
}
