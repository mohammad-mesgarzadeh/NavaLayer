import { z } from "zod";

/**
 * PLACEHOLDER domain.
 * Do not treat this as the production domain — set NEXT_PUBLIC_SITE_URL in the
 * deployment environment once the real domain is confirmed.
 */
const fallbackSiteUrl = "https://your-domain.example";

const siteUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  });

function resolveSiteUrl(): string {
  const parsed = siteUrlSchema.safeParse(process.env.NEXT_PUBLIC_SITE_URL);
  return parsed.success ? parsed.data.replace(/\/+$/, "") : fallbackSiteUrl;
}

export interface ContactAlternative {
  id: string;
  label: string;
  href: string;
  description?: string;
}

/**
 * Optional alternative contact channels (e.g. a confirmed profile or booking
 * link). Kept empty until real destinations exist; the Contact page renders an
 * alternatives block only when entries are configured here.
 */
const contactAlternatives: readonly ContactAlternative[] = [];

export const siteConfig = {
  name: "NavaLayer",
  slogan: "Design Beyond Pixels.",
  url: resolveSiteUrl(),
  /** PLACEHOLDER contact address — replace before launch. */
  placeholderEmail: "hello@navalayer.example",
  contactAlternatives,
  ogImage: "/images/og-image.png",
  ogImageAlt: "NavaLayer — Design Beyond Pixels.",
} as const;
