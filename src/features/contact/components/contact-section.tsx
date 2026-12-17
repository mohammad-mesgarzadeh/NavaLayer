import { Mail } from "lucide-react";

import { PlaceholderNotice } from "@/components/shared/placeholder-notice";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import type { ContactInfoContent } from "@/features/contact/lib/contact-content";

import { ContactForm } from "./contact-form";

interface ContactSectionProps {
  content: ContactInfoContent;
}

export function ContactSection({ content }: ContactSectionProps) {
  const alternatives = siteConfig.contactAlternatives;

  return (
    <Section id="contact-information" aria-labelledby="contact-information-title">
      <SectionHeading
        id="contact-information-title"
        index={content.meta.index}
        eyebrow={content.meta.eyebrow}
        title={content.meta.title}
        description={content.meta.description}
        className="max-w-3xl"
      />

      <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-8">
        <aside className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-card border border-border bg-surface/50 p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong bg-background/50 text-accent">
                  <Mail aria-hidden="true" className="size-4" />
                </span>
                <h3 className="type-h3 text-foreground">{content.emailTitle}</h3>
              </div>
              <Badge variant="secondary" className="tracking-normal normal-case">
                {content.emailBadge}
              </Badge>
            </div>

            <a
              href={`mailto:${siteConfig.placeholderEmail}`}
              className="mt-5 inline-flex min-h-11 items-center text-lg font-medium break-all text-foreground transition-colors duration-200 hover:text-accent"
            >
              {siteConfig.placeholderEmail}
            </a>
            <p className="type-small mt-3 text-muted">{content.emailNote}</p>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            {content.details.map((detail) => (
              <div
                key={detail.id}
                className="rounded-card border border-border bg-background/40 p-5"
              >
                <dt className="type-caption text-muted/80">{detail.label}</dt>
                <dd className="mt-2">
                  <span className="type-body block font-medium text-foreground">
                    {detail.value}
                  </span>
                  <span className="type-small mt-1.5 block text-muted">{detail.note}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface/50 p-6">
            <h3 className="type-caption text-muted">{content.nextStepsTitle}</h3>
            <ul className="flex flex-col gap-3">
              {content.nextSteps.map((item) => (
                <li key={item} className="type-small flex items-start gap-3 text-foreground/85">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <PlaceholderNotice className="border-border-strong/70 bg-background/30">
            {content.placeholderNote}
          </PlaceholderNotice>

          {alternatives.length > 0 ? (
            <div
              id="contact-alternatives"
              className="flex flex-col gap-4 rounded-card border border-border bg-surface/50 p-6"
            >
              <h3 className="type-caption text-muted">{content.alternativesTitle}</h3>
              <ul className="flex flex-col gap-3">
                {alternatives.map((alternative) => (
                  <li key={alternative.id}>
                    <a
                      href={alternative.href}
                      className="type-small inline-flex min-h-11 items-center gap-2 font-medium text-accent transition-colors duration-200 hover:text-foreground"
                    >
                      {alternative.label}
                    </a>
                    {alternative.description ? (
                      <p className="type-small text-muted">{alternative.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
