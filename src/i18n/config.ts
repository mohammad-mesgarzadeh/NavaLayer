export const locales = ["en", "fa"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export type Direction = "ltr" | "rtl";

export interface LocaleMeta {
  /** English name used in metadata and documentation. */
  label: string;
  /** Native name shown in language controls. */
  nativeLabel: string;
  dir: Direction;
  htmlLang: string;
  openGraphLocale: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  en: {
    label: "English",
    nativeLabel: "English",
    dir: "ltr",
    htmlLang: "en",
    openGraphLocale: "en_US",
  },
  fa: {
    label: "Persian",
    nativeLabel: "فارسی",
    dir: "rtl",
    htmlLang: "fa",
    openGraphLocale: "fa_IR",
  },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): Direction {
  return localeMeta[locale].dir;
}
