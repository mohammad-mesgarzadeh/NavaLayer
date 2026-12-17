import { z } from "zod";

export const projectTypeValues = ["website", "product", "design", "other"] as const;

export type ProjectType = (typeof projectTypeValues)[number];

export const budgetRangeValues = ["under-2k", "2k-5k", "5k-10k", "10k-plus", "not-sure"] as const;

export type BudgetRange = (typeof budgetRangeValues)[number];

/**
 * Contact form validation schema. Error messages are stable keys that the form
 * maps to localized strings from the `Contact.form.validation` namespace.
 * Budget Range is optional; project type, name, email, and details are required.
 */
export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(80, "nameMax"),
  email: z.string().trim().min(1, "emailInvalid").pipe(z.email("emailInvalid")),
  projectType: z.enum(projectTypeValues, { error: "projectTypeRequired" }),
  budgetRange: z
    .enum(budgetRangeValues, { error: "budgetRangeInvalid" })
    .or(z.literal(""))
    .optional(),
  message: z.string().trim().min(20, "messageMin").max(2000, "messageMax"),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export const contactFormFieldNames = [
  "name",
  "email",
  "projectType",
  "budgetRange",
  "message",
] as const;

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
