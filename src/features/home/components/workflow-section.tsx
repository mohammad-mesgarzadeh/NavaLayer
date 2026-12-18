import { getTranslations } from "next-intl/server";

import { Container } from "@/components/ui/container";
import { workflowSteps } from "@/data/workflow";

import { ChapterHeading } from "./chapter-heading";

export async function WorkflowSection() {
  const t = await getTranslations("Home");
  const tw = await getTranslations("Workflow");

  return (
    <section
      id="workflow"
      data-home-chapter
      className="home-section home-process"
      aria-labelledby="workflow-title"
    >
      <div className="home-scene-atmosphere home-atmosphere-process" aria-hidden="true" />
      <div className="home-scene-bridge" data-home-bridge="selected-works" aria-hidden="true" />
      <div className="home-process-scene">
        <Container className="home-container">
          <ChapterHeading index="05" eyebrow={t("workflow.eyebrow")} />
          <div className="home-process-heading" data-home-reveal>
            <h2 id="workflow-title" className="home-heading">
              {t("journey.processTitle")}
              <span className="home-muted-title">{t("journey.processTitleAccent")}</span>
            </h2>
            <p className="home-body">{t("workflow.description")}</p>
          </div>
          <div className="home-process-track">
            <span className="home-process-line" aria-hidden="true" />
            <span className="home-process-fill" aria-hidden="true" />
            <span className="home-process-mobile-fill" aria-hidden="true" />
            <span className="home-process-marker" aria-hidden="true" />
            <ol>
              {workflowSteps.map((step, index) => (
                <li key={step.id} data-home-reveal data-home-delay={index * 50}>
                  <div className="home-process-node" aria-hidden="true">
                    <span>{step.index}</span>
                    <i />
                  </div>
                  <h3>{tw(`items.${step.id}.title`)}</h3>
                  <p>{tw(`items.${step.id}.description`)}</p>
                </li>
              ))}
            </ol>
          </div>
          <p className="home-process-note">{t("journey.processNote")}</p>
        </Container>
      </div>
      <div className="home-scene-runway home-process-runway" aria-hidden="true" />
    </section>
  );
}
