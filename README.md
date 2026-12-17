# NavaLayer — Design Beyond Pixels.

A production-oriented, bilingual (English / Persian) frontend foundation for the **NavaLayer** creative developer portfolio. Built with Next.js App Router, TypeScript, Tailwind CSS v4, next-intl, and Motion, with true RTL/LTR support and an editorial “Premium Hybrid” visual language.

> **Placeholder notice:** This repository is a frontend foundation only. Project entries, profile copy, contact details, and the canonical domain (`https://your-domain.example`) are clearly marked placeholders. No real clients, testimonials, metrics, awards, or work history are claimed anywhere in the UI.

---

## Overview

- **Bilingual by design:** `/en` (LTR, English) and `/fa` (RTL, Persian) routes with locale-aware navigation, metadata, canonical URLs, `hreflang` alternates, sitemap, and robots.
- **Editorial homepage:** Split hero “Design Beyond Pixels.”, asymmetric selected-work layout, services grid, four-step workflow, about section, and contact CTA.
- **Complete page set:** Home, Work, Services, About, Contact, and project case-study routes (`/projects/[slug]`), with localized 404 handling.
- **Design system:** Brand tokens, locale-specific typography (Space Grotesk + Inter for English; Estedad + Vazirmatn for Persian), reusable UI primitives, and CVA-based variants.
- **Accessible and resilient:** Server Components by default, skip link, semantic landmarks, keyboard-accessible mobile sheet, reduced-motion support, and content that stays visible without JavaScript.
- **Frontend only:** No backend, database, auth, or API routes. The contact form validates on the client and shows a preview notice without sending data.

---

## Tech Stack

| Area            | Choice                                                             |
| --------------- | ------------------------------------------------------------------ |
| Framework       | Next.js `16.5.2` (App Router, Turbopack)                           |
| UI runtime      | React `19.3.1`, React DOM `19.3.1`                                 |
| Language        | TypeScript `6.0.3` (strict)                                        |
| Styling         | Tailwind CSS `4.3.5` (`@tailwindcss/turbopack`), `tw-animate-css`  |
| i18n            | next-intl `4.17.3` with `next/root-params`                         |
| Motion          | Motion `15.0.3` (`motion/react`)                                   |
| Icons           | lucide-react `1.92.0`                                              |
| UI primitives   | `radix-ui` `1.8.4` (Slot, Dialog/Sheet), CVA, clsx, tailwind-merge |
| Validation      | Zod `4.6.7`                                                        |
| Tooling         | ESLint `10.17.0`, eslint-config-next `16.5.2`, Prettier `3.10.3`   |
| Testing         | Playwright `1.66.0`                                                |
| Package manager | pnpm `12.29.0`                                                     |

---

## Getting Started

**Requirements:** Node.js `>= 20.9.0` and pnpm `12.29.0` (the project is pinned via `packageManager`).

```bash
pnpm install
cp .env.example .env.local   # optional: override NEXT_PUBLIC_SITE_URL
pnpm dev                     # http://localhost:3000 → redirects to /en
```

Production:

```bash
pnpm build
pnpm start
```

### Environment variables

| Variable               | Required | Description                                                                                                                                                           |
| ---------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | No       | Public origin used for metadata, canonical URLs, sitemap, and robots. Falls back to `https://your-domain.example`. Invalid values and non-`http(s)` URLs are ignored. |

### Security headers

`next.config.ts` disables `X-Powered-By` and applies baseline headers to pages, 404 responses, and static assets:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Content-Security-Policy: frame-ancestors 'none'`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

Configure HSTS and any deployment-specific CSP at the hosting layer once the final HTTPS domain is confirmed.

### Scripts

| Command             | Purpose                                                        |
| ------------------- | -------------------------------------------------------------- |
| `pnpm dev`          | Start the development server                                   |
| `pnpm build`        | Create a production build                                      |
| `pnpm start`        | Serve the production build                                     |
| `pnpm typecheck`    | Run `tsc --noEmit`                                             |
| `pnpm lint`         | Run ESLint (Next.js core-web-vitals + TypeScript + Prettier)   |
| `pnpm lint:fix`     | Auto-fix lint issues                                           |
| `pnpm format`       | Format the codebase with Prettier                              |
| `pnpm format:check` | Verify formatting without writing                              |
| `pnpm check`        | Run typecheck, lint, and format check                          |
| `pnpm test:e2e`     | Run the Playwright suite (builds and starts the app if needed) |
| `pnpm test:e2e:ui`  | Run Playwright in UI mode                                      |

> **Playwright browsers:** Run `pnpm exec playwright install chromium` once if Chromium is not already installed. The test config builds the app and starts `next start`, reusing an already-running server on port `3000` outside CI.

---

## Folder Structure

```text
NavaLayer/
├── e2e/                               # Playwright end-to-end tests
│   ├── about.spec.ts
│   ├── case-study.spec.ts
│   ├── contact-page.spec.ts
│   ├── contact.spec.ts
│   ├── home.spec.ts
│   ├── locale.spec.ts
│   ├── navigation.spec.ts
│   ├── security.spec.ts
│   ├── services.spec.ts
│   └── work.spec.ts
├── messages/                          # Localized copy (identical key structure)
│   ├── en.json
│   └── fa.json
├── public/
│   ├── fonts/                         # Placeholder folder (fonts are bundled via next/font/local)
│   ├── icons/
│   └── images/og-image.png            # 1200×630 Open Graph image
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── layout.tsx             # Root layout: fonts, direction, providers, header/footer
│   │   │   ├── page.tsx               # Homepage
│   │   │   ├── work/page.tsx          # Portfolio index
│   │   │   ├── services/page.tsx      # Services
│   │   │   ├── about/page.tsx         # About
│   │   │   ├── contact/page.tsx       # Contact
│   │   │   ├── projects/[slug]/page.tsx
│   │   │   ├── not-found.tsx          # Framework 404 boundary
│   │   │   └── system-404/page.tsx    # Server-rendered 404 target (proxy rewrite)
│   │   ├── icon.svg
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── assets/fonts/                  # Self-hosted woff2 variable fonts
│   ├── components/
│   │   ├── layout/                    # Header, Footer
│   │   ├── navigation/                # DesktopNav, MobileNav, LanguageSwitcher
│   │   ├── shared/                    # Logo, PageHeader, PlaceholderNotice, ProjectVisual, Reveal
│   │   └── ui/                        # Button, IconButton, Container, Section, SectionHeading,
│   │                                  # Badge, Card, Sheet, Input, Textarea, Select, Field, form-control
│   ├── config/                        # site, navigation, motion tokens, known routes
│   ├── data/                          # Projects, services, workflow, principles (structure + keys)
│   ├── features/
│   │   ├── home/components/           # HeroSection, HeroVisual, SelectedWorks, ServicesSection,
│   │   │                              # WorkflowSection, AboutSection, ContactCTA
│   │   ├── portfolio/
│   │   │   ├── components/            # PortfolioHero, PortfolioArchive, PortfolioGallery,
│   │   │   │                          # ProjectCard(View), ProjectGrid, ProjectDetails, case-study/*
│   │   │   └── lib/                   # Case-study content resolver
│   │   ├── services/
│   │   │   ├── components/            # ServicesHero(+Visual), ServicesOverview, ServicesDetails,
│   │   │   │                          # ServicesProcess, ServicesStack, ServicesFaq, ServiceCard, ServicesGrid
│   │   │   └── lib/                   # Services content resolver, service icons
│   │   ├── about/
│   │   │   ├── components/            # AboutHero(+Visual), AboutIntro, AboutSkills, AboutPrinciples,
│   │   │   │                          # AboutTools, PrinciplesGrid
│   │   │   └── lib/                   # About content resolver, about icons
│   │   ├── errors/components/         # NotFoundContent
│   │   └── contact/                   # ContactHero(+Visual), ContactSection, ContactForm, schema, lib
│   ├── hooks/                         # useActivePath
│   ├── i18n/                          # config, routing, request, navigation
│   ├── lib/                           # cn utility, fonts, metadata helpers
│   ├── styles/globals.css             # Tailwind v4 theme, tokens, typography, motion CSS
│   ├── types/                         # Shared types + next-intl type augmentation
│   └── proxy.ts                       # Next.js 16 middleware (next-intl + 404 routing)
├── .env.example
├── .prettierrc.json / .prettierignore
├── eslint.config.mjs
├── next.config.ts
├── playwright.config.ts
├── pnpm-workspace.yaml
└── tsconfig.json
```

---

## Architecture Notes

- **Server Components by default.** Only interactive pieces are client components: `Reveal`, `DesktopNav`, `MobileNav` (Sheet state), `LanguageSwitcher` (active pathname and locale switch), `PortfolioGallery` (filtering and live result count), `ProjectGallery` (case-study lightbox), `ContactForm`, and the shadcn `Sheet` primitives.
- **Progressive enhancement.** The Services FAQ uses native `<details>/<summary>` disclosure controls with no JavaScript requirement. Filters and the gallery lightbox enhance server-rendered content, and the Contact form remains readable and submit-safe without JavaScript.
- **Feature-first organization.** Page composition lives in `src/app/[locale]/**`; reusable product sections live under `src/features/*/components`; generic primitives live under `src/components/ui`.
- **Content model.** `src/data/*` holds typed structure (IDs, slugs, order, sample visual variants), while all human-readable copy lives in `messages/en.json` and `messages/fa.json`. Keys are kept in exact parity and typed via `src/types/next-intl.d.ts`.
- **Feature modules.** Home sections compose portfolio, services, and about components, keeping page files thin and metadata-focused.
- **Project visuals.** Case-study artwork is rendered as inline SVG (`ProjectVisual`, `HeroVisual`) using design tokens, so it stays sharp, themeable, and free of placeholder stock imagery.

---

## Localization

### Routing

- Locales: `en` (default, LTR) and `fa` (RTL). Every route is prefixed: `/en/...`, `/fa/...` (`localePrefix: "always"`).
- `src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts`) redirects `/` and unprefixed paths to the matching localized route via `next-intl/middleware`.
- `src/i18n/request.ts` resolves the active locale from `next/root-params` (`rootParams.locale()`), validates it with `hasLocale`, and loads `messages/{locale}.json`. Unknown locales call `notFound()`.
- `src/i18n/navigation.ts` exports locale-aware `Link`, `redirect`, `usePathname`, and `useRouter`. Always import navigation APIs from here.
- `src/i18n/config.ts` centralizes locale metadata: native labels, direction, `lang`, and Open Graph locale.

### Unknown routes and 404 handling

Next.js 16.5 currently renders page-level `notFound()` as a client-only error shell in production (upstream issues: `vercel/next.js#99287`, `#100596`, `#99793`, `#102480`). The response status is 404, but the server HTML is an empty `__next_error__` document, so the localized 404 is invisible without JavaScript.

Until that is fixed upstream, `src/proxy.ts` handles unknown localized paths itself:

1. `src/config/routes.ts` lists every known locale-less path (static pages plus generated project slugs).
2. If the requested `/{locale}/...` path is unknown, the proxy rewrites it to `/{locale}/system-404`, which renders `NotFoundContent` on the server inside the normal locale layout, and forces a `404` status.
3. The internal route rejects direct visits with the same 404 rewrite, so it cannot be indexed or used as a soft-404.
4. `src/app/[locale]/not-found.tsx` still exists as the framework boundary (for `notFound()` calls inside known pages) and shares the same content component.

This keeps `lang`/`dir`, header/footer, localized copy, and a real 404 status in the server response, including with JavaScript disabled. When the upstream fix lands, the proxy rule can be removed and `system-404` deleted.

### Layout and direction

- `<html lang={locale} dir={direction}>` is rendered by `src/app/[locale]/layout.tsx`.
- Layout uses logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `border-s/e`) rather than physical left/right utilities. Directional icons mirror with `rtl:rotate-180` or `rtl:-scale-x-100`.
- The mobile navigation sheet uses logical `start`/`end` sides with RTL-specific slide animations.
- The language switcher preserves the current pathname when switching locales.

### Typography by locale

Fonts are self-hosted variable `woff2` files in `src/assets/fonts/` and loaded through `next/font/local` (optimized, preloaded, and layout-shift free). Because `next/font/local` bundles and fingerprints its files, the fonts intentionally live under `src/assets` rather than `public/fonts`; the `public/fonts` directory remains as a placeholder for any future static assets.

| Locale | Body                     | Headings/Display       | Notes                                                         |
| ------ | ------------------------ | ---------------------- | ------------------------------------------------------------- |
| `en`   | Inter                    | Space Grotesk          | Tight negative tracking on display/headings                   |
| `fa`   | Vazirmatn (arabic/latin) | Estedad (arabic/latin) | Letter-spacing reset to `0`, relaxed line-heights for Persian |

CSS variables `--font-body` and `--font-heading` switch under `html[lang="fa"]`; `globals.css` also adapts leading and tracking variables per locale.

### Adding or editing copy

1. Edit keys in **both** `messages/en.json` and `messages/fa.json` (keep identical structure).
2. Use `getTranslations` in Server Components and `useTranslations` in Client Components.
3. Run `pnpm typecheck`; message keys are type-checked against `messages/en.json`.

### SEO metadata

- `src/lib/metadata.ts` builds localized titles, descriptions, canonical URLs, `hreflang` alternates (`en`, `fa`, `x-default`), Open Graph, and Twitter tags. Relative URLs resolve against `metadataBase` from `src/config/site.ts`.
- `sitemap.ts` lists every static route and placeholder project for both locales with language alternates.
- `robots.ts` allows crawling and references the sitemap.
- The site URL defaults to the **placeholder domain** `https://your-domain.example`; set `NEXT_PUBLIC_SITE_URL` in production.

---

## Design System

### Brand tokens (`src/styles/globals.css`)

| Token                      | Value     | Usage                             |
| -------------------------- | --------- | --------------------------------- |
| `--color-background`       | `#0B0D12` | Page background                   |
| `--color-surface`          | `#171B24` | Cards, navigation sheet, panels   |
| `--color-surface-raised`   | `#1D2330` | Elevated surfaces                 |
| `--color-foreground`       | `#F4F4F0` | Primary text                      |
| `--color-muted`            | `#9AA3B2` | Secondary text                    |
| `--color-accent`           | `#C6F56A` | Primary actions, highlights       |
| `--color-accent-secondary` | `#9C8BFF` | Secondary highlights and artwork  |
| `--color-border`           | `#252B38` | Subtle dividers and card outlines |

Tailwind v4 `@theme` also defines breakpoints, container widths (`max-w-page`, `max-w-prose`), radii (`rounded-card`, `rounded-panel`), shadows (`shadow-card`, `shadow-lift`, `shadow-glow`), and easings/durations. `tailwind-merge` is configured through `cn()` in `src/lib/utils.ts`.

### Typography classes

`.type-display`, `.type-h1`, `.type-h2`, `.type-h3`, `.type-lead`, `.type-body`, `.type-small`, `.type-caption`, and `.type-eyebrow` provide the responsive editorial scale and adapt tracking/leading per locale.

### UI primitives

- **Button / IconButton** — CVA variants (`primary`, `secondary`, `outline`, `ghost`; sizes `sm`, `md`, `lg`, `icon`), `asChild` support via Radix `Slot`.
- **Container / Section / SectionHeading** — consistent page rhythm, tones, spacing, and heading composition.
- **Badge / Card** — surface treatments used across project and service cards.
- **Sheet** — shadcn/ui-style Radix Dialog adapted for logical `start`/`end` sides and brand tokens.
- **Input / Textarea / Select / Field** — direction-aware form controls with consistent focus, invalid, hint, and error states.

### Motion and progressive enhancement

- **Above-the-fold hero** uses CSS-only entrance animations (`.animate-enter`, `.animate-enter-scale`) so the LCP content does not depend on JavaScript hydration.
- **Below-the-fold sections** use the `Reveal` client wrapper (`motion/react`, `whileInView`, `once: true`) with shared duration/easing tokens from `src/config/motion.ts`.
- **Reduced motion:** `useReducedMotion` disables Motion animations and a `@media (prefers-reduced-motion: reduce)` block forces `[data-reveal]` elements visible and collapses transitions/animations.
- **No JavaScript:** `[data-reveal]` elements are overridden to `opacity: 1; transform: none` through a `<noscript>` style block in the locale layout, so all content remains readable.

---

## Placeholder Content & Launch Checklist

Placeholder items are visibly labeled in the UI (badges, notices, footer note, and `.example` email/domain).

Before launch:

1. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
2. Replace `siteConfig.placeholderEmail` in `src/config/site.ts` and the corresponding `Contact.info.*` (email badge/note, availability detail, placeholder note) and `Footer.placeholderNote` copy in both message files; configure `contactAlternatives` in `src/config/site.ts` only if real channels exist.
3. Replace project entries in `src/data/projects.ts` and the `Projects.items.*` copy in both locales with real case studies (including verified screenshots/gallery data and external links); remove the `placeholderBadge` / placeholder notice UI or adapt it.
4. Replace About biography/experience/portrait placeholder copy (`Pages.about.*`, `Home.about.*`) with verified facts only, and confirm or complete the About tool categories (the backend tools category is explicitly pending).
5. Confirm or tailor `Services.items.*` and `Workflow.items.*` copy and deliverables for real engagements.
6. Update `src/config/site.ts` Open Graph alt text and regenerate `public/images/og-image.png` with final branding if desired.
7. Connect the contact form to a real backend (see below).

---

## Backend Integration Notes

This repository intentionally contains **no backend, database, authentication, or API routes**. The contact form is a UI preview:

- `src/features/contact/schema.ts` exports `contactFormSchema`, `projectTypeValues`, and `validateContactForm`. Field-level error codes are mapped to localized strings inside the form.
- On valid submit, `ContactForm` displays a localized “front-end preview only” notice. It performs no network request.
- The form uses `method="post"` so a JavaScript-disabled submission does not place name, email, or message values in the URL. Delivery is not implemented, so the preview still requires JavaScript.
- When adding delivery later:
  1. Create a route handler (`src/app/api/contact/route.ts`) or a Server Action that re-validates the payload with the same Zod schema on the server.
  2. Add delivery (email provider, CRM, etc.) using server-only environment variables; never expose provider keys with `NEXT_PUBLIC_`.
  3. Add rate limiting and spam protection (e.g., honeypot, CAPTCHA, or provider-side filtering).
  4. Map server responses to localized success/error states in `ContactForm` and remove the preview-only notices.
  5. Add tests for the new endpoint and update the Playwright contact test (which currently asserts that no write request is made).

---

## Testing

Playwright tests live in `e2e/` (10 spec files, 64 tests) and cover:

- **Homepage:** English/Persian rendering, `lang`/`dir` attributes, all core sections, metadata/canonical/hreflang/OG tags, and content visibility with JavaScript disabled.
- **Navigation:** desktop active states, mobile Sheet drawer (open, navigate, close), Persian mobile navigation, footer navigation, and skip link.
- **Locale & routes:** language switching with path preservation, root redirect, all localized main routes, project detail pages, localized 404 responses, sitemap, robots, and OG image.
- **Services:** all sections and six-stage process, native FAQ keyboard toggling, localized metadata/anchors, no-JS and reduced-motion behavior, viewport containment, and RTL mirroring.
- **Work:** derived filters, live result count, keyboard filtering, navigation to localized case studies, no-JS/reduced-motion behavior, and responsive RTL containment.
- **Case study:** full/omitted section ordering and numbering, localized sections and metadata, accessible gallery lightbox with keyboard controls and focus restoration, localized 404 slugs, no-JS/reduced-motion behavior, and responsive containment.
- **About:** all sections in order, localized metadata/anchors, navigation links, accessibility landmarks/labels, no-JS/reduced-motion behavior, and responsive RTL containment.
- **Contact page:** hero/info/preview form rendering, validation errors/focus/live status, preview-only submission, localized metadata, no-JS/reduced-motion behavior, accessibility labels/landmarks, and responsive RTL containment.
- **Contact form:** localized validation, preview notice, zero non-GET network requests, and Persian/RTL behavior.
- **Security baseline:** response security headers on pages, 404s, and static assets; no-JS contact submissions stay out of the URL.

```bash
pnpm exec playwright install chromium   # once per machine
pnpm test:e2e
```

`playwright.config.ts` runs `pnpm build && next start` as its web server unless a server is already listening on port `3000` (local runs), and reports results to the console and `playwright-report/`.

---

## Known Scope / Remaining Tasks

- Real project case studies, biography, portrait, availability, contact email, and final copy must be supplied before launch.
- Contact message delivery, spam protection, and server-side persistence are not implemented (frontend preview only by design).
- Replace the placeholder domain `https://your-domain.example` via `NEXT_PUBLIC_SITE_URL`; configure HSTS at the hosting layer once HTTPS is confirmed.
- Additional languages can be added by extending `src/i18n/config.ts`, `messages/`, and `localeMeta`.
- **Temporary 404 workaround:** `src/proxy.ts` + `src/app/[locale]/system-404` + `src/config/routes.ts` compensate for the Next.js 16.5 `notFound()` SSR bug described under [Unknown routes and 404 handling](#unknown-routes-and-404-handling). When adding a new page under `src/app/[locale]`, add its path to `staticRoutePaths` in `src/config/routes.ts` (or extend `isKnownLocalizedPath` for new dynamic routes) so the proxy recognizes it. Remove the workaround once the upstream fix is available.
