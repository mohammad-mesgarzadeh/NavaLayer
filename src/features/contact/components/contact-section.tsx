import { Mail } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Section } from "@/components/ui/section";
import { siteConfig } from "@/config/site";

import { ContactForm } from "./contact-form";

export async function ContactSection() {
  const t = await getTranslations("Contact");
  const nextSteps = t.raw("info.nextSteps") as string[];

  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <aside className="flex flex-col gap-8 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <h2 className="type-h3 text-foreground">{t("info.emailTitle")}</h2>
            <a
              href={`mailto:${siteConfig.placeholderEmail}`}
              className="group inline-flex items-center gap-3 self-start text-lg font-medium text-foreground transition-colors duration-200 hover:text-accent"
            >
              <span className="grid size-10 place-items-center rounded-full border border-border-strong bg-surface text-accent transition-colors duration-200 group-hover:border-accent/50">
                <Mail aria-hidden="true" className="size-4" />
              </span>
              <span className="break-all">{siteConfig.placeholderEmail}</span>
            </a>
            <p className="type-small max-w-sm text-muted">{t("info.emailNote")}</p>
          </div>

          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface/50 p-6">
            <h2 className="type-caption text-muted">{t("info.nextStepsTitle")}</h2>
            <ul className="flex flex-col gap-3">
              {nextSteps.map((item) => (
                <li key={item} className="type-small flex items-start gap-3 text-foreground/85">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
