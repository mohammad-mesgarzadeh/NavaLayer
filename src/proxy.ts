import createMiddleware from "next-intl/middleware";

import { routing } from "./i18n/routing";

/**
 * Next.js 16 renamed `middleware.ts` to `proxy.ts`.
 * next-intl still exposes the handler through `next-intl/middleware`.
 */
export default createMiddleware(routing);

export const config = {
  // Match all pathnames except API routes, Next.js internals, and files with an extension.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
