import { notFound } from "next/navigation";

/**
 * Catch-all route so unknown localized paths render the localized
 * `[locale]/not-found.tsx` boundary instead of a generic root 404.
 */
export default function CatchAllPage() {
  notFound();
}
