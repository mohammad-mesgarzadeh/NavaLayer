import { z } from "zod";

export const projectTypeValues = ["website", "product", "design", "other"] as const;

export type ProjectType = (typeof projectTypeValues)[number];

/**
 * Contact form validation schema. Error messages are stable keys that the form
 * maps to localized strings from the `Contact.form.validation` namespace.
 */
export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(80, "nameMax"),
  email: z.string().trim().min(1, "emailInvalid").pipe(z.email("emailInvalid")),
  projectType: z.enum(projectTypeValues, { error: "projectTypeRequired" }),
  message: z.string().trim().min(20, "messageMin").max(2000, "messageMax"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export const contactFormFieldNames = ["name", "email", "projectType", "message"] as const;

export type ContactFormFieldName = (typeof contactFormFieldNames)[number];

/**
 * Validates the form and returns a flat, localized-error-code map.
 */
export function validateContactForm(values: unknown): {
  success: boolean;
  data?: ContactFormValues;
  errors: ContactFormErrors;
} {
  const result = contactFormSchema.safeParse(values);

  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }

  const errors: ContactFormErrors = {};

  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && field in contactFormSchema.shape) {
      const key = field as ContactFormFieldName;
      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  return { success: false, errors };
}
