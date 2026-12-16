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
      <div className="flex flex-col gap-7 border-b border-border pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pb-12">
        <SectionHeading
          id="home-services-title"
          index="02"
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          description={t("services.description")}
          className="max-w-3xl"
        />
        <div className="flex shrink-0 flex-col items-start gap-4 lg:items-end">
          <span aria-hidden="true" className="hidden h-px w-24 bg-border-strong lg:block" />
          <Button asChild variant="outline" className="self-start lg:self-auto">
            <Link href="/services">
              {t("services.viewAll")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform duration-300 ease-editorial group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </Button>
        </div>
      </div>

      <ServicesGrid services={services} variant="editorial" className="mt-4 sm:mt-6" />
    </Section>
  );
}
