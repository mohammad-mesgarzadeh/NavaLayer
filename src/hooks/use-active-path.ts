"use client";

import { usePathname } from "@/i18n/navigation";

/**
 * Returns a matcher that checks whether the current locale-less pathname
 * belongs to one of the given route prefixes.
 */
export function useActivePath() {
  const pathname = usePathname();

  return (match: readonly string[]) =>
    match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
