import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { services } from "@/data/services";
import { Link } from "@/i18n/navigation";

import { ChapterHeading } from "./chapter-heading";

export async function ServicesSection() {
  const t = await getTranslations("Home");
  const ts = await getTranslations("Services");

  return (
    <section
      id="services"
      data-home-chapter
      className="home-section home-services"
      aria-labelledby="home-services-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-services" aria-hidden="true" />
      <div className="home-scene-bridge" data-home-bridge="about" aria-hidden="true" />
      <Container className="home-container">
        <ChapterHeading index="03" eyebrow={t("services.eyebrow")} />
        <div className="home-services-layout">
          <div className="home-services-intro" data-home-reveal>
            <h2 id="home-services-title" className="home-heading">
              {t("journey.servicesTitle")}
              <span className="home-muted-title">{t("journey.servicesTitleAccent")}</span>
            </h2>
            <p className="home-body">{t("services.description")}</p>
            <p className="home-placeholder-note">{t("journey.servicesNote")}</p>
            <Link href="/services" className="home-text-link">
              {t("services.viewAll")}
              <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={18} />
            </Link>
            <div className="home-service-diagram" aria-hidden="true">
              <span />
              <span />
              <span />
              <i>+</i>
            </div>
          </div>
          <ol className="home-service-list">
            {services.map((service, index) => (
              <li
                key={service.id}
                data-service={service.id}
                data-home-reveal
                data-home-delay={index * 30}
              >
                <Link
                  href={`/services#service-${service.id}`}
                  className="home-service-row"
                  aria-labelledby={`home-service-${service.id}`}
                >
                  <span className="home-service-index home-service-index-motion" aria-hidden="true">
                    {service.index}
                  </span>
                  <div className="home-service-content home-service-copy-motion">
                    <h3 id={`home-service-${service.id}`}>{ts(`items.${service.id}.title`)}</h3>
                    <p>{ts(`items.${service.id}.description`)}</p>
                  </div>
                  <span className="home-service-arrow">
                    <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={23} />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
