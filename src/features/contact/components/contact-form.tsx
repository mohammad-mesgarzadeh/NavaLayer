"use client";

import { CircleCheck, LoaderCircle, LockKeyhole, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
  budgetRangeValues,
  contactFormFieldNames,
  projectTypeValues,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormFieldName,
} from "../schema";

const initialValues: Record<ContactFormFieldName, string> = {
  name: "",
  email: "",
  projectType: "",
  budgetRange: "",
  message: "",
};

type PreviewPhase = "idle" | "checking" | "preview";

/**
 * Contact form UI only.
 *
 * Validates input on the client with Zod, shows a brief local checking state,
 * then presents a localized preview notice. It deliberately performs no
 * network request — message delivery is left for the backend phase.
 */
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const [values, setValues] = useState<Record<ContactFormFieldName, string>>(initialValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [phase, setPhase] = useState<PreviewPhase>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const clearPendingPreview = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const resolveError = (code?: string): string | undefined => {
    switch (code) {
      case undefined:
        return undefined;
      case "nameMin":
        return t("validation.nameMin");
      case "nameMax":
        return t("validation.nameMax");
      case "emailInvalid":
        return t("validation.emailInvalid");
      case "projectTypeRequired":
        return t("validation.projectTypeRequired");
      case "budgetRangeInvalid":
        return t("validation.budgetRangeInvalid");
      case "messageMin":
        return t("validation.messageMin");
      case "messageMax":
        return t("validation.messageMax");
      default:
        return t("validation.generic");
    }
  };

  const updateField = (field: ContactFormFieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (phase !== "idle") {
      clearPendingPreview();
      setPhase("idle");
    }
    if (errors[field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase === "checking") {
      return;
    }

    const result = validateContactForm(values);
    setErrors(result.errors);

    if (!result.success) {
      clearPendingPreview();
      setPhase("idle");
      const firstInvalid = contactFormFieldNames.find((field) => result.errors[field]);
      if (firstInvalid) {
        const element = formRef.current?.elements.namedItem(firstInvalid);
        if (element instanceof HTMLElement) {
          element.focus();
        }
      }
      return;
    }

    clearPendingPreview();
    setPhase("checking");
    // Local-only state so the loading state is visible; no network request is made.
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setPhase("preview");
    }, 450);
  };

  const describedBy = (field: ContactFormFieldName, hint = false) => {
    const ids: string[] = [];
    if (errors[field]) ids.push(`${field}-error`);
    if (hint) ids.push(`${field}-hint`);
    return ids.length > 0 ? ids.join(" ") : undefined;
  };

  const isChecking = phase === "checking";
  const isPreview = phase === "preview";

  return (
    <form
      ref={formRef}
      id="contact-form"
      data-state={phase}
      method="post"
      aria-busy={isChecking}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="contact-form-title"
      className="flex scroll-mt-28 flex-col gap-6 rounded-panel border border-border bg-surface/60 p-6 shadow-card sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 id="contact-form-title" className="type-h3 text-foreground">
          {t("title")}
        </h2>
        <p className="type-small text-muted">{t("description")}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label={t("name")} required error={resolveError(errors.name)}>
          <Input
            id="name"
            name="name"
            required
            autoComplete="name"
            placeholder={t("namePlaceholder")}
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name")}
          />
        </Field>

        <Field id="email" label={t("email")} required error={resolveError(errors.email)}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            dir="ltr"
            placeholder={t("emailPlaceholder")}
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email")}
            className="text-start"
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="projectType"
          label={t("projectType")}
          required
          error={resolveError(errors.projectType)}
        >
          <Select
            id="projectType"
            name="projectType"
            required
            value={values.projectType}
            onChange={(event) => updateField("projectType", event.target.value)}
            aria-invalid={Boolean(errors.projectType)}
            aria-describedby={describedBy("projectType")}
          >
            <option value="" disabled>
              {t("projectTypePlaceholder")}
            </option>
            {projectTypeValues.map((value) => (
              <option key={value} value={value}>
                {t(`projectTypes.${value}`)}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          id="budgetRange"
          label={t("budgetRange")}
          hint={t("budgetRangeHint")}
          error={resolveError(errors.budgetRange)}
        >
          <Select
            id="budgetRange"
            name="budgetRange"
            value={values.budgetRange}
            onChange={(event) => updateField("budgetRange", event.target.value)}
            aria-invalid={Boolean(errors.budgetRange)}
            aria-describedby={describedBy("budgetRange", true)}
          >
            <option value="">{t("budgetRangePlaceholder")}</option>
            {budgetRangeValues.map((value) => (
              <option key={value} value={value}>
                {t(`budgetRanges.${value}`)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field id="message" label={t("message")} required error={resolveError(errors.message)}>
        <Textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder={t("messagePlaceholder")}
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message")}
        />
      </Field>

      <div className="flex flex-col gap-4">
        <p id="contact-required-hint" className="type-small text-muted">
          {t("requiredHint")}
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button type="submit" size="lg" disabled={isChecking} className="w-full sm:w-auto">
            {isChecking ? (
              <>
                <LoaderCircle aria-hidden="true" className="animate-spin" />
                {t("checking")}
              </>
            ) : (
              <>
                {t("submit")}
                <Send aria-hidden="true" className="rtl:-scale-x-100" />
              </>
            )}
          </Button>
          <p className="type-caption max-w-xs text-muted/90">{t("previewNote")}</p>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {isChecking ? (
          <p
            role="status"
            className="type-small flex items-start gap-3 rounded-2xl border border-border-strong bg-background/50 px-4 py-3 text-muted"
          >
            <LoaderCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 animate-spin text-accent"
            />
            <span>{t("checkingStatus")}</span>
          </p>
        ) : null}
        {isPreview ? (
          <p
            role="status"
            className={cn(
              "type-small flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-foreground",
            )}
          >
            <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>{t("previewNotice")}</span>
          </p>
        ) : null}
      </div>

      <p className="type-small flex items-start gap-2 border-t border-border pt-5 text-muted/80">
        <span className="grid size-4 shrink-0 place-items-center text-accent-secondary">
          <LockKeyhole aria-hidden="true" className="size-4" />
        </span>
        <span>{t("privacyNote")}</span>
      </p>
    </form>
  );
}
