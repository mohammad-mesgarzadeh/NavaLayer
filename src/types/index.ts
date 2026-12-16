import type { Locale } from "@/i18n/config";

/** A value that has a translation for each supported locale. */
export type Localized<T = string> = Record<Locale, T>;

/** Route params shared by every localized route. */
export interface LocaleParams {
  locale: string;
}

/** Route params for localized routes with an extra dynamic segment. */
export type WithLocaleParams<Extra extends Record<string, string>> = LocaleParams & Extra;
