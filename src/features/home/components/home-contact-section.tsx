import { ArrowUp, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";

import { ChapterHeading } from "./chapter-heading";

/** Homepage-only closing chapter; shared inner-page ContactCTA is unchanged. */
export async function HomeContactSection() {
  const t = await getTranslations("Home.journey");

  return (
    <section
      id="home-contact"
      data-home-chapter
      className="home-section home-contact"
      aria-labelledby="contact-cta-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-contact" aria-hidden="true" />
      <div className="home-scene-bridge" data-home-bridge="workflow" aria-hidden="true" />
      <div className="home-contact-art" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="home-contact-scene">
        <Container className="home-container">
          <ChapterHeading index="06" eyebrow={t("contact")}>
            <span className="home-contact-mark" aria-hidden="true">
              ↗
            </span>
          </ChapterHeading>
          <div data-home-reveal>
            <h2 id="contact-cta-title" className="home-contact-title">
              <span>{t("contactLine1")}</span>
              <span>{t("contactLine2")}</span>
            </h2>
            <div className="home-contact-bottom">
              <div>
                <p className="home-contact-description">{t("contactDescription")}</p>
                <p className="home-contact-note">{t("contactNote")}</p>
              </div>
              <Link href="/contact" className="home-contact-link">
                <span>{t("contactCta")}</span>
                <ArrowUpRight aria-hidden="true" className="home-directional-arrow" />
              </Link>
            </div>
          </div>
          <div className="home-contact-signoff">
            <p>{t("closingNote")}</p>
            <a href="#introduction" className="home-back-top">
              {t("backToTop")}
              <ArrowUp aria-hidden="true" size={16} />
            </a>
          </div>
        </Container>
      </div>
      <div className="home-scene-runway home-contact-runway" aria-hidden="true" />
    </section>
  );
}
