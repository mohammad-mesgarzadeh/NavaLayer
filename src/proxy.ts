import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { isKnownLocalizedPath, localizedNotFoundSegment } from "./config/routes";
import { isLocale } from "./i18n/config";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

/**
 * Next.js 16.5 currently renders page-level `notFound()` as a client-only
 * error shell in production (upstream issue: vercel/next.js#99287), which
 * leaves 404 pages blank without JavaScript. Until that is fixed, unknown
 * localized paths are rewritten to a server-rendered localized 404 page and
 * the response keeps a real 404 status.
 */
export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const maybeLocale = segments[0];

  if (maybeLocale && isLocale(maybeLocale)) {
    const locale = maybeLocale;
    const localeLessPath = `/${segments.slice(1).join("/")}`;
    const isInternalNotFoundRoute = localeLessPath === `/${localizedNotFoundSegment}`;

    if (isInternalNotFoundRoute) {
      // Allow the rewritten request through, but direct visits still 404.
      if (searchParams.has("_notFound")) {
        return intlMiddleware(request);
      }

      const url = request.nextUrl.clone();
      url.searchParams.set("_notFound", "1");
      return NextResponse.rewrite(url, { status: 404 });
    }

    if (!isKnownLocalizedPath(localeLessPath)) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/${localizedNotFoundSegment}`;
      url.searchParams.set("_notFound", "1");
      return NextResponse.rewrite(url, { status: 404 });
    }
  }

  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except API routes, Next.js internals, and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
