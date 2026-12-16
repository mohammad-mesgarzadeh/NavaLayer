import { ArrowLeft, ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { ProjectVisual } from "@/components/shared/project-visual";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getNextProject, type Project } from "@/data/projects";
import { Link } from "@/i18n/navigation";

interface ProjectDetailsProps {
  project: Project;
}

export async function ProjectDetails({ project }: ProjectDetailsProps) {
  const t = await getTranslations("Projects");
  const tc = await getTranslations("Common");
  const slug = project.slug;

  const title = t(`items.${slug}.title`);
  const category = t(`items.${slug}.category`);
  const summary = t(`items.${slug}.summary`);
  const overview = t(`items.${slug}.overview`);
  const approach = t(`items.${slug}.approach`);
  const scope = t.raw(`items.${slug}.scope`) as string[];
  const nextProject = getNextProject(slug);

  return (
    <>
      <article>
        <header className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="bg-editorial-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-60"
          />
          <Container className="relative pt-10 pb-12 sm:pt-14 sm:pb-16">
            <Link
              href="/work"
              className="type-small inline-flex items-center gap-2 rounded-full text-muted transition-colors duration-200 hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
              {tc("backToWork")}
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Badge variant="accent">{t("placeholderBadge")}</Badge>
              <span className="type-caption text-muted">
                {t("detail.indexLabel")} {project.index}
              </span>
              <span aria-hidden="true" className="size-1 rounded-full bg-border-strong" />
              <span className="type-caption text-muted">{category}</span>
            </div>

            <h1 className="type-h1 mt-5 max-w-4xl text-foreground">{title}</h1>
            <p className="type-lead mt-5 max-w-2xl text-muted">{summary}</p>

            <PlaceholderNotice className="mt-8 max-w-3xl">
              {t("detail.placeholderNotice")}
            </PlaceholderNotice>
          </Container>
        </header>

        <Section spacing="compact">
          <div className="overflow-hidden rounded-panel border border-border bg-surface shadow-card">
            <div className="aspect-[16/9] w-full">
              <ProjectVisual variant={project.visual} accent={project.accent} />
            </div>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col gap-10 lg:col-span-8">
              <section className="flex flex-col gap-4">
                <h2 className="type-h3 text-foreground">{t("detail.overviewTitle")}</h2>
                <p className="type-body max-w-2xl text-muted">{overview}</p>
              </section>

              <section className="flex flex-col gap-4">
                <h2 className="type-h3 text-foreground">{t("detail.approachTitle")}</h2>
                <p className="type-body max-w-2xl text-muted">{approach}</p>
              </section>
            </div>

            <aside className="flex flex-col gap-8 self-start rounded-card border border-border bg-surface/50 p-6 lg:col-span-4">
              <div className="flex flex-col gap-3">
                <h2 className="type-caption text-muted">{t("detail.scopeTitle")}</h2>
                <ul className="flex flex-col gap-2.5">
                  {scope.map((item) => (
                    <li
                      key={item}
                      className="type-small flex items-start gap-2.5 text-foreground/85"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 border-t border-border pt-6">
                <h2 className="type-caption text-muted">{t("detail.stackTitle")}</h2>
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <li key={item}>
                      <Badge variant="outline" className="tracking-normal normal-case">
                        {item}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </Section>
      </article>

      {nextProject ? (
        <Section spacing="compact" tone="surface" aria-label={t("detail.nextProjectLabel")}>
          <Link
            href={`/projects/${nextProject.slug}`}
            className="group flex flex-col gap-4 rounded-panel border border-border bg-background/50 p-6 transition-colors duration-300 hover:border-accent/40 sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <span className="flex flex-col gap-2">
              <span className="type-caption text-muted">{t("detail.nextProjectLabel")}</span>
              <span className="type-h3 text-foreground transition-colors duration-300 group-hover:text-accent">
                {t(`items.${nextProject.slug}.title`)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full border border-border-strong text-foreground transition-colors duration-300 group-hover:border-accent group-hover:text-accent"
            >
              <ArrowRight className="size-5 rtl:rotate-180" />
            </span>
          </Link>
        </Section>
      ) : null}
    </>
  );
}
