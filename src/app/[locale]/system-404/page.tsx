import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { NotFoundContent } from "@/features/errors/components/not-found-content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("NotFound");

  return {
    title: t("eyebrow"),
    robots: {
      index: false,
      follow: false,
    },
  };
}

/**
 * Internal target for the proxy's 404 rewrite. Visiting this route directly is
 * also answered with a 404 status by the proxy.
 */
export default function SystemNotFoundPage() {
  return <NotFoundContent />;
}
