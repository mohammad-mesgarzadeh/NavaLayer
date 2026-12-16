export type NavKey = "work" | "services" | "about" | "contact";

export interface NavItem {
  key: NavKey;
  href: "/work" | "/services" | "/about" | "/contact";
  /** Pathname prefixes that should mark this item as active. */
  match: readonly string[];
}

export const mainNav: readonly NavItem[] = [
  { key: "work", href: "/work", match: ["/work", "/projects"] },
  { key: "services", href: "/services", match: ["/services"] },
  { key: "about", href: "/about", match: ["/about"] },
  { key: "contact", href: "/contact", match: ["/contact"] },
];
