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
        "inline-flex items-center rounded-full border border-border/90 bg-surface/50 p-0.5 shadow-[inset_0_1px_0_rgb(244_244_240/0.04)]",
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
              "rounded-full px-2.5 py-1.5 text-[0.6875rem] leading-none font-semibold tracking-[0.14em] transition-[color,background-color,box-shadow] duration-200",
              active
                ? "bg-accent text-background shadow-[0_0_18px_-6px_rgb(198_245_106/0.7)]"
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
