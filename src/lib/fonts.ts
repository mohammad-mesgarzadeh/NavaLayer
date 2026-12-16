import localFont from "next/font/local";

/**
 * Self-hosted variable fonts loaded through next/font/local.
 * Fonts are split by script subset so Persian and Latin glyphs resolve to the
 * right family while staying optimized and layout-shift free.
 */

const vazirmatnArabic = localFont({
  src: "../assets/fonts/vazirmatn-arabic-wght-normal.woff2",
  variable: "--font-vazirmatn-arabic",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

const vazirmatnLatin = localFont({
  src: "../assets/fonts/vazirmatn-latin-wght-normal.woff2",
  variable: "--font-vazirmatn-latin",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

const estedadArabic = localFont({
  src: "../assets/fonts/estedad-arabic-wght-normal.woff2",
  variable: "--font-estedad-arabic",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

const estedadLatin = localFont({
  src: "../assets/fonts/estedad-latin-wght-normal.woff2",
  variable: "--font-estedad-latin",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["Tahoma", "Arial", "sans-serif"],
});

const spaceGrotesk = localFont({
  src: "../assets/fonts/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const inter = localFont({
  src: "../assets/fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const fontVariables = [
  vazirmatnArabic.variable,
  vazirmatnLatin.variable,
  estedadArabic.variable,
  estedadLatin.variable,
  spaceGrotesk.variable,
  inter.variable,
].join(" ");
