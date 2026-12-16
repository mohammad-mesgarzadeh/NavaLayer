import { getTranslations } from "next-intl/server";

import { Reveal } from "@/components/shared/reveal";
import { principles } from "@/data/principles";

export async function PrinciplesGrid() {
  const t = await getTranslations("About.principles");

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {principles.map((principle, index) => (
        <Reveal key={principle.id} delay={(index % 2) * 0.07} className="h-full">
          <article className="flex h-full flex-col gap-4 rounded-card border border-border bg-surface/55 p-6 sm:p-7">
            <span className="type-caption text-accent">{principle.index}</span>
            <h3 className="type-h3 text-foreground">{t(`${principle.id}.title`)}</h3>
            <p className="type-body text-muted">{t(`${principle.id}.description`)}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
