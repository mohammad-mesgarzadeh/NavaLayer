import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { defaultLocale, localeMeta, locales, type Locale } from "@/i18n/config";

function normalizePath(path: string): string {
  if (!path || path === "/") {
    return "";
  }
  return path.startsWith("/") ? path : `/${path}`;
}

export function buildLanguageAlternates(path: string): Record<string, string> {
  const suffix = normalizePath(path);
  const languages: Record<string, string> = {};

  for (const locale of locales) {
    languages[locale] = `/${locale}${suffix}`;
  }
  languages["x-default"] = `/${defaultLocale}${suffix}`;

  return languages;
}

interface BuildMetadataInput {
  locale: Locale;
  title: string;
  description: string;
  /** Locale-less pathname, e.g. "/work" or "/projects/placeholder-01". */
  path?: string;
}

/**
 * Builds localized metadata with canonical URLs, hreflang alternates, and
 * Open Graph / Twitter defaults. Relative URLs resolve against metadataBase.
 */
export function buildMetadata({
  locale,
  title,
  description,
  path = "/",
}: BuildMetadataInput): Metadata {
  const suffix = normalizePath(path);
  const canonical = `/${locale}${suffix}`;
  const socialTitle = `${title} — ${siteConfig.name}`;
  const otherLocales = locales.filter((item) => item !== locale);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: buildLanguageAlternates(path),
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: socialTitle,
      description,
      url: canonical,
      locale: localeMeta[locale].openGraphLocale,
      alternateLocale: otherLocales.map((item) => localeMeta[item].openGraphLocale),
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteConfig.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteConfig.ogImage],
    },
  };
}
