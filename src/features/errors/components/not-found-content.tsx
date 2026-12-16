import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

/**
 * Server-rendered localized 404 content.
 *
 * It is used by both the framework not-found boundary and the proxy-driven
 * `/[locale]/system-404` route. The proxy route is what guarantees a 404
 * status with full server HTML for unknown localized paths.
 */
export async function NotFoundContent() {
  const t = await getTranslations("NotFound");

  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute start-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/5 blur-3xl rtl:translate-x-1/2"
      />
      <Container className="relative py-20">
        <p className="type-eyebrow text-accent">
          <span aria-hidden="true" className="h-px w-6 bg-accent/70" />
          {t("eyebrow")}
        </p>
        <h1 className="type-h1 mt-6 max-w-2xl text-foreground">{t("title")}</h1>
        <p className="type-lead mt-5 max-w-xl text-muted">{t("description")}</p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link href="/">
              <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
              {t("backHome")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/work">
              {t("viewWork")}
              <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
