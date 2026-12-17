"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav } from "@/config/navigation";
import { useActivePath } from "@/hooks/use-active-path";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { LanguageSwitcher } from "./language-switcher";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("Nav");
  const tc = useTranslations("Common");
  const isActive = useActivePath();

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <IconButton aria-label={t("openMenu")} variant="outline" className="lg:hidden">
          <Menu aria-hidden="true" />
        </IconButton>
      </SheetTrigger>

      <SheetContent side="end" closeLabel={t("closeMenu")} className="gap-0 p-0">
        <SheetHeader className="border-b border-border px-6 py-5 pe-16">
          <Logo label={tc("brandHome")} onClick={close} />
          <SheetTitle className="sr-only">{t("menuTitle")}</SheetTitle>
          <SheetDescription className="sr-only">{t("menuDescription")}</SheetDescription>
        </SheetHeader>

        <nav aria-label={t("mobileNavigation")} className="flex-1 overflow-y-auto px-5 py-4">
          <ul className="flex flex-col">
            {mainNav.map((item, index) => {
              const active = isActive(item.match);

              return (
                <li key={item.key} className="border-b border-border/70 last:border-b-0">
                  <SheetClose asChild>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center justify-between gap-4 py-4 transition-colors duration-200",
                        active ? "text-foreground" : "text-muted hover:text-foreground",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-6 w-0.5 transition-colors duration-200",
                            active ? "bg-accent" : "bg-transparent",
                          )}
                        />
                        <span className="type-h3">{t(item.key)}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "type-caption tabular-nums transition-colors duration-200",
                          active ? "text-accent" : "text-muted/80 group-hover:text-foreground",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  </SheetClose>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-4 border-t border-border px-6 py-6">
          <div className="flex items-center justify-between gap-3">
            <span className="type-small text-muted">{t("languageSwitcher")}</span>
            <LanguageSwitcher onNavigate={close} />
          </div>
          <SheetClose asChild>
            <Link
              href="/contact"
              onClick={close}
              className={buttonVariants({ className: "w-full" })}
            >
              {t("cta")}
            </Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
