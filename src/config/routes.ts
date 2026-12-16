import { projectSlugs } from "@/data/projects";

/** Locale-less pathnames that have a real page under `src/app/[locale]`. */
export const staticRoutePaths = ["/", "/work", "/services", "/about", "/contact"] as const;

function normalizePath(path: string): string {
  if (!path) return "/";
  const withLeadingSlash = path.startsWith("/") ? path : `/${path}`;
  return withLeadingSlash.length > 1 ? withLeadingSlash.replace(/\/+$/, "") : "/";
}

/**
 * Returns true when a locale-less pathname maps to a known page.
 * Used by the proxy to render a server-side localized 404 for unknown paths.
 */
export function isKnownLocalizedPath(path: string): boolean {
  const normalized = normalizePath(path);

  if ((staticRoutePaths as readonly string[]).includes(normalized)) {
    return true;
  }

  const projectMatch = /^\/projects\/([^/]+)$/.exec(normalized);
  if (projectMatch?.[1]) {
    return (projectSlugs as readonly string[]).includes(projectMatch[1]);
  }

  return false;
}

/** Internal, locale-prefixed route that renders the 404 UI. */
export const localizedNotFoundSegment = "system-404";
