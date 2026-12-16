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
      <ul className="flex items-center gap-0.5">
        {mainNav.map((item) => {
          const active = isActive(item.match);

          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.8125rem] font-medium tracking-[0.01em] transition-colors duration-200",
                  active ? "text-foreground" : "text-muted hover:text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1 rounded-full bg-accent transition-[opacity,transform] duration-300 ease-editorial",
                    active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                  )}
                />
                {t(item.key)}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-4 -bottom-0.5 h-px origin-center bg-accent/70 transition-transform duration-300 ease-editorial",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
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
