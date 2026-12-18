import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

import { ChapterHeading } from "./chapter-heading";
import { HeroVisual } from "./hero-visual";

export async function HeroSection() {
  const t = await getTranslations("Home");

  return (
    <section
      id="introduction"
      data-home-chapter
      className="home-section home-hero"
      aria-labelledby="hero-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-hero" aria-hidden="true" />
      <div className="home-hero-glow" aria-hidden="true" />
      <div className="home-hero-scene">
        <Container className="home-container home-hero-container">
          <ChapterHeading index="01" eyebrow={t("hero.eyebrow")}>
            <span className="home-edition">{t("journey.edition")}</span>
          </ChapterHeading>
          <div className="home-hero-composition">
            <h1 id="hero-title" className="home-hero-title">
              <span>{t("hero.titleLine1")}</span>
              <span>{t("hero.titleLine2")}</span>
              <span className="home-hero-accent">{t("hero.titleLine3")}</span>
            </h1>
            <HeroVisual
              eyebrow={t("hero.visualEyebrow")}
              caption={t("journey.artCaption")}
              ariaLabel={t("journey.artLabel")}
            />
          </div>
          <div className="home-hero-bottom">
            <a className="home-scroll-link" href="#about">
              <span className="home-scroll-circle">
                <ArrowDown aria-hidden="true" size={18} />
              </span>
              <span className="home-scroll-copy">
                <span>{t("journey.scrollPrompt")}</span>
                <span className="home-scroll-progress-track" aria-hidden="true">
                  <span className="home-scroll-progress" />
                </span>
              </span>
            </a>
            <div className="home-hero-intro">
              <p>{t("journey.heroIntro")}</p>
              <div className="home-hero-actions">
                <a href="#selected-works" className="home-button home-button-primary">
                  {t("hero.primaryCta")}
                  <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={19} />
                </a>
                <Link href="/contact" className="home-text-link">
                  {t("journey.heroSecondaryCta")}
                  <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={17} />
                </Link>
              </div>
            </div>
          </div>
        </Container>
        <div className="home-disciplines">
          <span>{t("hero.disciplines")}</span>
          <span aria-hidden="true" className="home-disciplines-mark">
            ✳
          </span>
          <span aria-hidden="true">{t("journey.closingNote")}</span>
        </div>
      </div>
      <div className="home-scene-runway home-hero-runway" aria-hidden="true" />
    </section>
  );
}
