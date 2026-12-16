"use client";

import { useTranslations } from "next-intl";

import { mainNav } from "@/config/navigation";
import { useActivePath } from "@/hooks/use-active-path";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface DesktopNavProps {
  className?: string;
}

export function DesktopNav({ className }: DesktopNavProps) {
  const t = useTranslations("Nav");
  const isActive = useActivePath();

  return (
    <nav aria-label={t("primaryNavigation")} className={cn("hidden lg:block", className)}>
      <ul className="flex items-center gap-1">
        {mainNav.map((item) => {
          const active = isActive(item.match);

          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
                  active ? "text-foreground" : "text-muted hover:text-foreground",
                )}
              >
                {t(item.key)}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-4 bottom-0.5 h-px origin-center bg-accent transition-transform duration-300 ease-editorial",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
