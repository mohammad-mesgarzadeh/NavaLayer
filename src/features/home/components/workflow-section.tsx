import { getTranslations } from "next-intl/server";

import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { workflowSteps } from "@/data/workflow";

export async function WorkflowSection() {
  const t = await getTranslations("Home");
  const tw = await getTranslations("Workflow");

  return (
    <Section id="workflow" aria-labelledby="workflow-title">
      <SectionHeading
        id="workflow-title"
        eyebrow={t("workflow.eyebrow")}
        title={t("workflow.title")}
        description={t("workflow.description")}
      />

      <Reveal className="mt-12 sm:mt-16">
        <ol className="grid gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((step) => (
            <li key={step.id} className="flex flex-col gap-4 bg-background p-6 sm:p-7 lg:p-8">
              <span className="type-caption text-accent">{step.index}</span>
              <h3 className="type-h3 text-foreground">{tw(`items.${step.id}.title`)}</h3>
              <p className="type-body text-muted">{tw(`items.${step.id}.description`)}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
