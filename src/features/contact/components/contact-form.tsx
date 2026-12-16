"use client";

import { CircleCheck, Info, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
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
  message: "",
};

/**
 * Contact form UI only.
 *
 * Validates input on the client with Zod, then shows a localized preview
 * notice. It deliberately performs no network request — message delivery is
 * left for the backend phase.
 */
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const [values, setValues] = useState<Record<ContactFormFieldName, string>>(initialValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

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
    if (submitted) {
      setSubmitted(false);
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

    const result = validateContactForm(values);
    setErrors(result.errors);
    setSubmitted(result.success);

    if (!result.success) {
      const firstInvalid = contactFormFieldNames.find((field) => result.errors[field]);
      if (firstInvalid) {
        const element = formRef.current?.elements.namedItem(firstInvalid);
        if (element instanceof HTMLElement) {
          element.focus();
        }
      }
      return;
    }

    // Front-end preview only: keep the validated values visible, do not send.
  };

  const describedBy = (field: ContactFormFieldName, hint?: boolean) => {
    const ids: string[] = [];
    if (errors[field]) ids.push(`${field}-error`);
    if (hint) ids.push(`${field}-hint`);
    return ids.length > 0 ? ids.join(" ") : undefined;
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="contact-form-title"
      className="flex flex-col gap-6 rounded-panel border border-border bg-surface/60 p-6 shadow-card sm:p-8"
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

      <Field
        id="projectType"
        label={t("projectType")}
        required
        error={resolveError(errors.projectType)}
      >
        <Select
          id="projectType"
          name="projectType"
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

      <Field id="message" label={t("message")} required error={resolveError(errors.message)}>
        <Textarea
          id="message"
          name="message"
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
          <Button type="submit" size="lg" className="w-full sm:w-auto">
            {t("submit")}
            <Send aria-hidden="true" className="rtl:-scale-x-100" />
          </Button>
          <p className="type-caption max-w-xs text-muted/90">{t("previewNote")}</p>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {submitted ? (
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
          <Info aria-hidden="true" className="size-4" />
        </span>
        <span>{t("previewNote")}</span>
      </p>
    </form>
  );
}
