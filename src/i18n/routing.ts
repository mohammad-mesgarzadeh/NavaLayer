import { defineRouting } from "next-intl/routing";

import { defaultLocale, locales } from "./config";

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every route is explicitly prefixed: /en/... and /fa/...
  localePrefix: "always",
});
