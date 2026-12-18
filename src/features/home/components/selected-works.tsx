import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ProjectVisual } from "@/components/shared/project-visual";
import { Container } from "@/components/ui/container";
import { featuredProjects } from "@/data/projects";
import { Link } from "@/i18n/navigation";

import { ChapterHeading } from "./chapter-heading";

export async function SelectedWorks() {
  const t = await getTranslations("Home");
  const tp = await getTranslations("Projects");
  const tc = await getTranslations("Common");

  return (
    <section
      id="selected-works"
      data-home-chapter
      className="home-section home-work"
      aria-labelledby="selected-works-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-work" aria-hidden="true" />
      <div className="home-scene-bridge" data-home-bridge="services" aria-hidden="true" />
      <Container className="home-container">
        <ChapterHeading index="04" eyebrow={t("selectedWorks.eyebrow")}>
          <Link href="/work" className="home-text-link">
            {t("selectedWorks.viewAll")}
            <ArrowUpRight aria-hidden="true" className="home-directional-arrow" size={18} />
          </Link>
        </ChapterHeading>
        <div className="home-work-intro" data-home-reveal>
          <h2 id="selected-works-title" className="home-heading">
            {t("selectedWorks.title")}
          </h2>
          <p className="home-body">{t("selectedWorks.description")}</p>
        </div>
        <p className="home-work-notice">{t("journey.workNote")}</p>
        <div className="home-project-grid">
          {featuredProjects.map((project, index) => {
            const title = tp(`items.${project.slug}.title`);
            return (
              <article
                key={project.slug}
                className="home-project"
                data-accent={project.accent}
                data-home-reveal
                data-home-delay={index * 60}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="home-project-image-link"
                  aria-label={`${tc("viewProject")} — ${title}`}
                >
                  <div className="home-project-preview">
                    <div className="home-project-art-mask">
                      <div className="home-project-art-motion">
                        <ProjectVisual variant={project.visual} accent={project.accent} />
                      </div>
                    </div>
                    <span className="home-project-topline" aria-hidden="true">
                      <span>N/L — {project.index}</span>
                      <span>↗</span>
                    </span>
                    {project.isPlaceholder ? (
                      <span className="home-project-badge">{tp("placeholderBadge")}</span>
                    ) : null}
                    <span className="home-project-view" aria-hidden="true">
                      <ArrowUpRight className="home-directional-arrow" size={28} />
                    </span>
                  </div>
                </Link>
                <p className="home-preview-label">{t("journey.previewLabel")}</p>
                <div className="home-project-meta">
                  <div>
                    <p className="home-project-category">{tp(`items.${project.slug}.category`)}</p>
                    <h3>
                      <Link href={`/projects/${project.slug}`}>{title}</Link>
                    </h3>
                  </div>
                  <span className="home-project-number" aria-hidden="true">
                    {project.index}
                  </span>
                </div>
                <p className="home-project-summary">{tp(`items.${project.slug}.summary`)}</p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
