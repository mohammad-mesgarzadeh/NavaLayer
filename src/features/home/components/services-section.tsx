import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { services } from "@/data/services";
import { Link } from "@/i18n/navigation";

import { ServicesGrid } from "../../services/components/services-grid";

export async function ServicesSection() {
  const t = await getTranslations("Home");

  return (
    <Section id="services" tone="surface" aria-labelledby="home-services-title">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <SectionHeading
          id="home-services-title"
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          description={t("services.description")}
        />
        <Button asChild variant="outline" className="shrink-0 self-start sm:self-auto">
          <Link href="/services">
            {t("services.viewAll")}
            <ArrowRight
              aria-hidden="true"
              className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            />
          </Link>
        </Button>
      </div>

      <ServicesGrid services={services} variant="compact" className="mt-12 sm:mt-16" />
    </Section>
  );
}
