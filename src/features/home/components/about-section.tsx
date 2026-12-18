import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

import { ChapterHeading } from "./chapter-heading";

export async function AboutSection() {
  const t = await getTranslations("Home");

  return (
    <section
      id="about"
      data-home-chapter
      className="home-section home-about"
      aria-labelledby="home-about-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-about" aria-hidden="true" />
      <div className="home-scene-bridge" data-home-bridge="introduction" aria-hidden="true" />
      <div className="home-philosophy-scene">
        <Container className="home-container">
          <ChapterHeading index="02" eyebrow={t("about.eyebrow")} />
          <div className="home-philosophy-statement" data-home-reveal>
            <h2 id="home-about-title" className="home-statement">
              <span>{t("journey.philosophyLine1")}</span>
              <span className="home-statement-accent">{t("journey.philosophyLine2")}</span>
            </h2>
            <span className="home-philosophy-star" aria-hidden="true">
              ✳
            </span>
          </div>
          <div className="home-about-grid">
            <div className="home-about-margin" data-home-reveal>
              <p className="home-eyebrow">{t("about.title")}</p>
              <p className="home-placeholder-note">{t("about.placeholderNote")}</p>
            </div>
            <div className="home-about-copy" data-home-reveal data-home-delay="80">
              <p className="home-lead">{t("about.description")}</p>
              <p className="home-body">{t("journey.philosophyNote")}</p>
              <p className="home-body">{t("about.secondary")}</p>
              <Link href="/about" className="home-text-link">
                {t("about.cta")}
                <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={18} />
              </Link>
            </div>
          </div>
        </Container>
      </div>
      <div className="home-scene-runway home-about-runway" aria-hidden="true" />
    </section>
  );
}
