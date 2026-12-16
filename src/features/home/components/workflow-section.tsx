import { CodeXml, PenTool, Rocket, Search, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { workflowSteps, type WorkflowStepId } from "@/data/workflow";

const workflowIcons: Record<WorkflowStepId, LucideIcon> = {
  discover: Search,
  design: PenTool,
  build: CodeXml,
  deliver: Rocket,
};

export async function WorkflowSection() {
  const t = await getTranslations("Home");
  const tw = await getTranslations("Workflow");

  return (
    <Section id="workflow" aria-labelledby="workflow-title">
      <SectionHeading
        id="workflow-title"
        index="03"
        eyebrow={t("workflow.eyebrow")}
        title={t("workflow.title")}
        description={t("workflow.description")}
        className="max-w-3xl"
      />

      <Reveal className="mt-12 sm:mt-16">
        <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {workflowSteps.map((step) => {
            const Icon = workflowIcons[step.id];

            return (
              <li
                key={step.id}
                className="group relative flex flex-col border-t border-border pt-7 pb-8 last:pb-0 sm:pb-8 lg:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute start-0 -top-px h-px w-10 bg-accent transition-[width] duration-500 ease-editorial group-hover:w-20"
                />

                <div className="flex items-center justify-between gap-4">
                  <span className="grid size-10 place-items-center rounded-full border border-border-strong bg-surface/50 text-accent transition-[border-color,background-color] duration-300 group-hover:border-accent/50 group-hover:bg-accent/10">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="numeral-outline font-display text-4xl leading-none font-semibold tracking-[-0.04em]"
                  >
                    {step.index}
                  </span>
                </div>

                <h3 className="type-h3 mt-8 text-foreground">{tw(`items.${step.id}.title`)}</h3>
                <p className="type-body mt-3 max-w-sm text-muted">
                  {tw(`items.${step.id}.description`)}
                </p>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </Section>
  );
}
