"use client";

import { useLocale, useTranslations } from "next-intl";

import { locales, type Locale } from "@/i18n/config";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const shortLabels: Record<Locale, string> = {
  en: "EN",
  fa: "FA",
};

interface LanguageSwitcherProps {
  className?: string;
  onNavigate?: () => void;
}

export function LanguageSwitcher({ className, onNavigate }: LanguageSwitcherProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Nav");

  const labels: Record<Locale, string> = {
    en: t("languageEn"),
    fa: t("languageFa"),
  };

  return (
    <div
      role="group"
      aria-label={t("languageSwitcher")}
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface/60 p-1",
        className,
      )}
    >
      {locales.map((item) => {
        const active = item === locale;

        return (
          <Link
            key={item}
            href={pathname}
            locale={item}
            hrefLang={item}
            lang={item}
            onClick={onNavigate}
            aria-current={active ? "true" : undefined}
            aria-label={labels[item]}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold tracking-[0.08em] transition-colors duration-200",
              active
                ? "bg-accent text-background"
                : "text-muted hover:text-foreground focus-visible:text-foreground",
            )}
          >
            {shortLabels[item]}
          </Link>
        );
      })}
    </div>
  );
}
