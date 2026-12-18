import { animate, getElementNode, scroll, type DOMKeyframesDefinition } from "motion";

type MotionElement = HTMLElement | SVGElement;
type Animatable = "transform" | "opacity" | "clipPath" | "color";
type FrameValue = string | number;
type FrameValues = Partial<Record<Animatable, FrameValue>>;
type Frames = Partial<Record<Animatable, FrameValue[]>>;
type Key = { at: number; frames: FrameValues };
type Range = { start: number; end: number };
type Geometry = { top: number; bottom: number; height: number; width: number };
type Chapter = {
  id: string;
  index: number;
  element: HTMLElement;
  geometry: Geometry;
  arrive: Range;
  depart: Range;
};

const chapterIds = [
  "introduction",
  "about",
  "services",
  "selected-works",
  "workflow",
  "home-contact",
] as const;

const mutedColor = "rgb(154, 163, 178)";
const foregroundColor = "rgb(244, 244, 240)";
const accentColor = "rgb(198, 245, 106)";
const secondaryColor = "rgb(156, 139, 255)";
const serviceColors = [accentColor, secondaryColor, accentColor, secondaryColor, foregroundColor];

const cssProperty = (property: Animatable) => (property === "clipPath" ? "clip-path" : property);
const clamp = (value: number, maximum: number) => Math.min(maximum, Math.max(0, value));

/** Imperative enhancement of server-rendered chapters; never owns the scroller. */
export function createHomeMotion(root: HTMLElement): () => void {
  const document = root.ownerDocument;
  const window = document.defaultView;
  if (!window) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const styles = new Map<MotionElement, Map<string, { value: string; priority: string }>>();
  const attributes = new Map<HTMLElement, Map<string, string | null>>();
  const stops: (() => void)[] = [];
  const observed = new Map<Element, { width: number; height: number } | undefined>();
  let disposed = false;
  let refreshFrame = 0;
  let maximum = 0;

  const rememberStyle = (element: MotionElement, property: string) => {
    let saved = styles.get(element);
    if (!saved) styles.set(element, (saved = new Map()));
    if (!saved.has(property)) {
      saved.set(property, {
        value: element.style.getPropertyValue(property),
        priority: element.style.getPropertyPriority(property),
      });
    }
  };
  const writeStyle = (element: MotionElement, property: string, value: string) => {
    rememberStyle(element, property);
    element.style.setProperty(property, value);
  };
  const rememberAttribute = (element: HTMLElement, name: string) => {
    let saved = attributes.get(element);
    if (!saved) attributes.set(element, (saved = new Map()));
    if (!saved.has(name)) saved.set(name, element.getAttribute(name));
  };
  const writeAttribute = (element: HTMLElement, name: string, value: string | null) => {
    rememberAttribute(element, name);
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  };

  const restore = () => {
    // Detach timelines before cancelling: no queued scroll update may revive a control.
    while (stops.length) stops.pop()?.();
    for (const [element, saved] of styles) {
      for (const [property, { value, priority }] of saved) {
        if (value) element.style.setProperty(property, value, priority);
        else element.style.removeProperty(property);
      }
    }
    for (const [element, saved] of attributes) {
      for (const [name, value] of saved) {
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      }
    }
  };

  const measure = (element: Element): Geometry => {
    const rect = element.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    return { top, bottom: top + rect.height, height: rect.height, width: rect.width };
  };

  const range = (start: number, end: number): Range => {
    start = clamp(start, maximum);
    end = Math.max(start, clamp(end, maximum));
    // Collapsed bottom-of-document ranges still have a reachable, reversible interval.
    if (end - start < 1 && maximum >= 1) {
      end = Math.min(maximum, start + 1);
      start = Math.max(0, end - 1);
    }
    return { start, end };
  };

  const bind = (element: MotionElement | null, frames: Frames, positions: number[]) => {
    if (!element) return;
    const entries = Object.entries(frames).filter(
      (entry): entry is [Animatable, FrameValue[]] => (entry[1]?.length ?? 0) > 0,
    );
    if (!entries.length || !positions.length) return;
    for (const [property] of entries) {
      rememberStyle(element, cssProperty(property));
      if (property === "transform") {
        for (const managed of ["translate", "scale", "rotate"]) rememberStyle(element, managed);
      }
    }

    if (maximum < 1) {
      for (const [property, values] of entries) {
        const value = values[0];
        if (value !== undefined) writeStyle(element, cssProperty(property), String(value));
      }
      return;
    }

    const times: number[] = [];
    const indices: number[] = [];
    positions.forEach((position, index) => {
      const time = Math.max(times[times.length - 1] ?? 0, clamp(position, maximum) / maximum);
      if (time === times[times.length - 1]) indices[indices.length - 1] = index;
      else {
        times.push(time);
        indices.push(index);
      }
    });
    if (!times.length) return;
    if (times[0] !== 0) {
      times.unshift(0);
      indices.unshift(indices[0]!);
    }
    if (times[times.length - 1] !== 1) {
      times.push(1);
      indices.push(indices[indices.length - 1]!);
    }
    const padded = Object.fromEntries(
      entries.map(([property, values]) => [property, indices.map((index) => values[index]!)]),
    ) as DOMKeyframesDefinition;

    const control = animate(element, padded, { duration: 1, ease: "linear", times });
    const stopScroll = scroll(control);
    stops.push(() => {
      stopScroll();
      control.cancel();
      // Motion queues value renders separately from playback. Unbind only our
      // keys so a pending render cannot overwrite restored inline styles.
      const node = getElementNode(element);
      for (const [property] of entries) node.removeValue(property);
    });
  };

  /**
   * Scroll-scrubs any number of property tracks. Properties that share the same
   * key positions are grouped into one animation to keep layer/timeline count low.
   */
  const scrub = (element: MotionElement | null | undefined, keys: Key[]) => {
    if (!element) return;
    const byProperty = new Map<Animatable, { at: number; value: FrameValue }[]>();
    for (const key of keys) {
      if (!Number.isFinite(key.at)) continue;
      const at = clamp(key.at, maximum);
      for (const property of Object.keys(key.frames) as Animatable[]) {
        const value = key.frames[property];
        if (value === undefined) continue;
        let list = byProperty.get(property);
        if (!list) byProperty.set(property, (list = []));
        list.push({ at, value });
      }
    }
    const groups = new Map<string, { positions: number[]; frames: Frames }>();
    for (const [property, entries] of byProperty) {
      entries.sort((a, b) => a.at - b.at);
      const deduped: { at: number; value: FrameValue }[] = [];
      for (const entry of entries) {
        const previous = deduped[deduped.length - 1];
        if (previous && Math.abs(previous.at - entry.at) < 0.01) deduped[deduped.length - 1] = entry;
        else deduped.push(entry);
      }
      if (!deduped.length) continue;
      const positions = deduped.map((entry) => entry.at);
      const signature = positions.map((position) => position.toFixed(3)).join(",");
      let group = groups.get(signature);
      if (!group) {
        group = { positions, frames: {} };
        groups.set(signature, group);
      }
      group.frames[property] = deduped.map((entry) => entry.value);
    }
    for (const group of groups.values()) bind(element, group.frames, group.positions);
  };

  const select = (element: Element, selector: string) =>
    element.querySelector<MotionElement>(selector);
  const selectAll = (element: Element, selector: string) =>
    Array.from(element.querySelectorAll<MotionElement>(selector));

  const disable = () => {
    if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
    restore();
  };

  const refresh = () => {
    refreshFrame = 0;
    if (disposed) return;
    if (reduced.matches) {
      disable();
      return;
    }
    restore();

    const viewport = document.documentElement.clientHeight || window.innerHeight;
    const width = document.documentElement.clientWidth;
    const mobile = width < 768;
    const desktop = width >= 1024;
    const mode = mobile ? "mobile" : desktop ? "desktop" : "tablet";
    const amount = mobile ? 0.4 : desktop ? 1 : 0.65;
    const direction = getComputedStyle(root).direction === "rtl" ? -1 : 1;
    const header = document.querySelector<HTMLElement>("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const footerElement = document.querySelector<HTMLElement>("body > footer");
    const footerHeight = footerElement?.getBoundingClientRect().height ?? 0;
    const rootFontSize =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const stickyTop = headerHeight + rootFontSize;
    const prefersSticky = desktop && viewport >= 672;

    writeAttribute(root, "data-home-motion", mode);
    writeStyle(root, "--home-sticky-top", `${stickyTop}px`);

    // 1) Natural fit checks before opting elements into sticky layouts. Runways
    // stay hidden until data-home-sticky is written, so heights are natural here.
    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>(
        ".home-hero-scene, .home-philosophy-scene, .home-process-scene, .home-contact-scene",
      ),
    );
    for (const scene of scenes) {
      const height = scene.getBoundingClientRect().height;
      const contact = scene.classList.contains("home-contact-scene");
      if (
        prefersSticky &&
        height > 0 &&
        height <= viewport - stickyTop - 24 &&
        (!contact || height + footerHeight <= viewport - stickyTop)
      ) {
        writeStyle(scene, "--home-sticky-top", `${stickyTop}px`);
        writeAttribute(scene, "data-home-sticky", "true");
      }
    }

    const servicesChapter = root.querySelector<HTMLElement>("#services[data-home-chapter]");
    const servicesLayout =
      servicesChapter?.querySelector<HTMLElement>(".home-services-layout") ?? null;
    const servicesIntro =
      servicesLayout?.querySelector<HTMLElement>(".home-services-intro") ?? null;
    if (prefersSticky && servicesLayout && servicesIntro) {
      const introHeight = servicesIntro.getBoundingClientRect().height;
      if (introHeight > 0 && introHeight <= viewport - stickyTop - 48) {
        writeAttribute(servicesLayout, "data-home-intro-sticky", "true");
      }
    }

    const workChapter = root.querySelector<HTMLElement>("#selected-works[data-home-chapter]");
    const projectGrid = workChapter?.querySelector<HTMLElement>(".home-project-grid") ?? null;
    const articles = workChapter
      ? Array.from(workChapter.querySelectorAll<HTMLElement>("article.home-project"))
      : [];
    let stacked = false;
    if (prefersSticky && projectGrid && articles.length > 1) {
      writeAttribute(projectGrid, "data-home-stack", "true");
      articles.forEach((article) => writeAttribute(article, "data-home-stack", "true"));
      const heights = articles.map((article) => article.getBoundingClientRect().height);
      stacked = heights.every(
        (height) => height > 0 && height <= viewport - stickyTop - 64,
      );
      if (!stacked) {
        writeAttribute(projectGrid, "data-home-stack", null);
        articles.forEach((article) => writeAttribute(article, "data-home-stack", null));
      }
    }

    // 2) Measure every natural document position with sticky positioning
    // temporarily neutralized (runways/stack layout stay in flow).
    const positionOverrides: Array<{ element: HTMLElement; value: string }> = [];
    const overridePosition = (element: HTMLElement) => {
      positionOverrides.push({ element, value: element.style.getPropertyValue("position") });
      element.style.setProperty("position", "relative");
    };
    scenes.forEach((scene) => {
      if (scene.dataset.homeSticky === "true") overridePosition(scene);
    });
    if (stacked) articles.forEach(overridePosition);

    const scrollingElement = document.scrollingElement ?? document.documentElement;
    maximum = Math.max(0, scrollingElement.scrollHeight - viewport);

    const chapters: Chapter[] = [];
    for (const id of chapterIds) {
      const element = root.querySelector<HTMLElement>(`#${id}[data-home-chapter]`);
      if (!element) continue;
      chapters.push({
        id,
        index: chapters.length,
        element,
        geometry: measure(element),
        arrive: range(0, 0),
        depart: range(0, 0),
      });
    }
    const chapterMap = new Map(chapters.map((chapter) => [chapter.id, chapter]));
    const footer =
      document.querySelector<HTMLElement>('body > footer > [data-slot="container"]') ??
      document.querySelector<HTMLElement>("body > footer");
    const footerGeometry = footer ? measure(footer) : undefined;

    const seamTo = (targetTop: number) => range(targetTop - viewport * 0.92, targetTop - stickyTop);
    chapters.forEach((chapter, index) => {
      chapter.arrive =
        index === 0 ? range(0, Math.min(maximum, 1)) : seamTo(chapter.geometry.top);
      const next = chapters[index + 1];
      if (next) chapter.depart = seamTo(next.geometry.top);
      else if (footerGeometry) chapter.depart = seamTo(footerGeometry.top);
      else chapter.depart = range(maximum, maximum);
    });

    const scenePhase = (chapter: Chapter, scene: HTMLElement | null) => {
      if (scene && scene.dataset.homeSticky === "true") {
        const geometry = measure(scene);
        const hold = range(
          geometry.top - stickyTop,
          chapter.geometry.bottom - geometry.height - stickyTop,
        );
        return {
          sticky: true,
          pinStart: hold.start,
          pinEnd: hold.end,
          enter: chapter.arrive,
          depart: chapter.depart,
        };
      }
      const enter = range(
        Math.max(0, chapter.geometry.top - viewport * 0.9),
        chapter.geometry.top - viewport * 0.25,
      );
      return {
        sticky: false,
        pinStart: enter.end,
        pinEnd: range(
          chapter.geometry.top + chapter.geometry.height - viewport * 0.6,
          chapter.geometry.top + chapter.geometry.height - viewport * 0.2,
        ).end,
        enter,
        depart: chapter.depart,
      };
    };

    const elementKeys = (
      element: Element,
      from: FrameValues,
      to: FrameValues,
      options?: { start?: number; end?: number; clip?: boolean },
    ): Key[] => {
      const geometry = measure(element);
      const startOffset = options?.start ?? 0.88;
      const endOffset = options?.end ?? 0.46;
      const start = geometry.top - viewport * startOffset;
      const end = Math.max(start + 1, geometry.top - viewport * endOffset);
      const first: Key = { at: start, frames: { ...from } };
      const second: Key = { at: end, frames: { ...to } };
      if (options?.clip) {
        first.frames.clipPath = "inset(0 0 100% 0)";
        second.frames.clipPath = "inset(0 0 0% 0)";
      }
      return [first, second];
    };

    // Shared seams: each incoming atmosphere and bridge sweep uses the same
    // document-space range as the outgoing chapter's recede.
    chapters.forEach((chapter, index) => {
      if (index === 0) return;
      const contact = chapter.id === "home-contact";
      const peak = contact ? 0.16 : 0.68;
      const rest = contact ? 0.03 : 0.12;
      scrub(select(chapter.element, ":scope > .home-scene-atmosphere"), [
        {
          at: chapter.arrive.start,
          frames: {
            opacity: contact ? 0.02 : 0.06,
            transform: `translateY(${90 * amount}px) scale(1.06)`,
          },
        },
        {
          at: chapter.arrive.end,
          frames: { opacity: peak, transform: "translateY(0px) scale(1)" },
        },
        {
          at: chapter.depart.start,
          frames: { opacity: peak, transform: "translateY(0px) scale(1.005)" },
        },
        {
          at: chapter.depart.end,
          frames: { opacity: rest, transform: `translateY(${-80 * amount}px) scale(1.05)` },
        },
      ]);
      const bridgeSpan = Math.max(1, chapter.arrive.end - chapter.arrive.start);
      scrub(select(chapter.element, ":scope > .home-scene-bridge"), [
        {
          at: chapter.arrive.start,
          frames: {
            opacity: 0,
            transform: `translateY(${24 * amount}px) scaleY(0.6)`,
            clipPath: "inset(0 46% 0 46%)",
          },
        },
        {
          at: chapter.arrive.start + bridgeSpan * 0.48,
          frames: {
            opacity: 0.92,
            transform: "translateY(0px) scaleY(1)",
            clipPath: "inset(0 0% 0 0%)",
          },
        },
        {
          at: chapter.arrive.end,
          frames: {
            opacity: 0,
            transform: `translateY(${-16 * amount}px) scaleY(1.15)`,
            clipPath: "inset(0 0% 0 0%)",
          },
        },
      ]);
    });

    // ---------------------------------------------------------------------
    // 01 — Hero: pinned opening composition that contracts, separates and
    // hands off to the philosophy chapter.
    // ---------------------------------------------------------------------
    const hero = chapterMap.get("introduction");
    if (hero) {
      const heroScene = hero.element.querySelector<HTMLElement>(".home-hero-scene");
      const phase = scenePhase(hero, heroScene);
      const start = phase.sticky ? phase.pinStart : Math.max(0, phase.enter.start);
      const end = Math.max(start + 1, phase.sticky ? phase.pinEnd : phase.enter.start + viewport * 0.95);
      const span = end - start;
      const at = (fraction: number) => start + span * fraction;
      const exitEnd = Math.max(end + viewport * 0.12, hero.depart.end);

      scrub(select(hero.element, ".home-hero-title"), [
        { at: start, frames: { transform: "translateY(0px) scale(1)", opacity: 1 } },
        {
          at: at(0.45),
          frames: {
            transform: `translateY(${-10 * amount}px) scale(${1 - 0.06 * amount})`,
            opacity: 1,
          },
        },
        {
          at: end,
          frames: {
            transform: `translateY(${-26 * amount}px) scale(${1 - 0.15 * amount})`,
            opacity: 0.95,
          },
        },
        {
          at: exitEnd,
          frames: {
            transform: `translateY(${-70 * amount}px) scale(${1 - 0.26 * amount})`,
            opacity: 0.3,
          },
        },
      ]);

      const lines = selectAll(hero.element, ".home-hero-title > span");
      if (lines[0]) {
        scrub(lines[0], [
          { at: start, frames: { transform: "translateY(0px)", opacity: 1 } },
          { at: at(0.35), frames: { transform: `translateY(${-4 * amount}px)`, opacity: 1 } },
          {
            at: at(0.75),
            frames: { transform: `translateY(${-22 * amount}px)`, opacity: 0.72 },
          },
          {
            at: exitEnd,
            frames: { transform: `translateY(${-110 * amount}px)`, opacity: 0 },
          },
        ]);
      }
      if (lines[1]) {
        scrub(lines[1], [
          {
            at: start,
            frames: { transform: "translateY(0px) translateX(0px)", opacity: 1 },
          },
          {
            at: at(0.5),
            frames: {
              transform: `translateY(${-12 * amount}px) translateX(${direction * 10 * amount}px)`,
              opacity: 1,
            },
          },
          {
            at: at(0.86),
            frames: {
              transform: `translateY(${-54 * amount}px) translateX(${direction * 34 * amount}px)`,
              opacity: 0.35,
            },
          },
          {
            at: exitEnd,
            frames: {
              transform: `translateY(${-150 * amount}px) translateX(${direction * 70 * amount}px)`,
              opacity: 0,
            },
          },
        ]);
      }
      if (lines[2]) {
        scrub(lines[2], [
          {
            at: start,
            frames: {
              transform: "translateY(0px) scale(1) rotate(0deg)",
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
            },
          },
          {
            at: at(0.28),
            frames: {
              transform: `translateY(${-2 * amount}px) scale(1.015) rotate(0deg)`,
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
            },
          },
          {
            at: at(0.68),
            frames: {
              transform: `translateY(${-42 * amount}px) scale(1.01) rotate(${-1.5 * amount}deg)`,
              opacity: 0.55,
              clipPath: "inset(0 0 10% 0)",
            },
          },
          {
            at: end,
            frames: {
              transform: `translateY(${-82 * amount}px) scale(0.97) rotate(${-2.5 * amount}deg)`,
              opacity: 0.22,
              clipPath: "inset(0 0 38% 0)",
            },
          },
          {
            at: exitEnd,
            frames: {
              transform: `translateY(${-180 * amount}px) scale(0.9) rotate(${-4 * amount}deg)`,
              opacity: 0,
              clipPath: "inset(0 0 70% 0)",
            },
          },
        ]);
      }

      scrub(select(hero.element, ".home-hero-visual"), [
        {
          at: start,
          frames: {
            transform: `translateY(${18 * amount}px) scale(${1 - 0.03 * amount}) rotate(${-2.5 * amount}deg)`,
            opacity: 1,
          },
        },
        {
          at: at(0.4),
          frames: { transform: "translateY(0px) scale(1.01) rotate(0deg)", opacity: 1 },
        },
        {
          at: end,
          frames: {
            transform: `translateY(${-22 * amount}px) scale(${1 + 0.08 * amount}) rotate(${3 * amount}deg)`,
            opacity: 0.94,
          },
        },
        {
          at: exitEnd,
          frames: {
            transform: `translateY(${-72 * amount}px) scale(${1 + 0.16 * amount}) rotate(${8 * amount}deg)`,
            opacity: 0.28,
          },
        },
      ]);

      for (const [selector, sign] of [
        [".home-ribbon-back", -1],
        [".home-ribbon-front", 1],
      ] as const) {
        const ribbon = select(hero.element, selector);
        if (!ribbon) continue;
        if (!mobile) {
          writeStyle(ribbon, "transform-origin", "50% 50%");
          writeStyle(ribbon, "transform-box", "fill-box");
        }
        scrub(ribbon, [
          {
            at: start,
            frames: {
              transform: `translateY(${sign * -10 * amount}px) rotate(${sign * 8 * amount}deg)`,
            },
          },
          {
            at: at(0.4),
            frames: { transform: "translateY(0px) rotate(0deg)" },
          },
          {
            at: end,
            frames: {
              transform: `translateY(${sign * -14 * amount}px) rotate(${sign * -16 * amount}deg)`,
            },
          },
          {
            at: exitEnd,
            frames: {
              transform: `translateY(${sign * -34 * amount}px) rotate(${sign * -34 * amount}deg)`,
            },
          },
        ]);
      }

      scrub(select(hero.element, ".home-hero-glow"), [
        { at: start, frames: { opacity: 0.55, transform: "translateY(0px) scale(1)" } },
        {
          at: at(0.45),
          frames: { opacity: 0.95, transform: `translateY(${-10 * amount}px) scale(1.08)` },
        },
        {
          at: end,
          frames: { opacity: 0.78, transform: `translateY(${-36 * amount}px) scale(1.16)` },
        },
        {
          at: exitEnd,
          frames: { opacity: 0.12, transform: `translateY(${-90 * amount}px) scale(1.26)` },
        },
      ]);

      scrub(select(hero.element, ".home-hero-bottom"), [
        { at: start, frames: { opacity: 1, transform: "translateY(0px)" } },
        { at: at(0.4), frames: { opacity: 1, transform: "translateY(0px)" } },
        {
          at: end,
          frames: { opacity: 0.55, transform: `translateY(${26 * amount}px)` },
        },
        {
          at: exitEnd,
          frames: { opacity: 0.05, transform: `translateY(${86 * amount}px)` },
        },
      ]);

      scrub(select(hero.element, ".home-disciplines"), [
        { at: start, frames: { opacity: 1, transform: "translateY(0px)" } },
        {
          at: at(0.55),
          frames: { opacity: 0.8, transform: `translateY(${8 * amount}px)` },
        },
        {
          at: end,
          frames: { opacity: 0.2, transform: `translateY(${26 * amount}px)` },
        },
      ]);

      scrub(select(hero.element, ".home-hero .home-chapter-heading"), [
        { at: start, frames: { opacity: 1, transform: "translateY(0px)" } },
        {
          at: at(0.5),
          frames: { opacity: 0.9, transform: `translateY(${-4 * amount}px)` },
        },
        {
          at: exitEnd,
          frames: { opacity: 0.1, transform: `translateY(${-48 * amount}px)` },
        },
      ]);

      scrub(select(hero.element, ":scope > .home-scene-atmosphere"), [
        { at: start, frames: { opacity: 1, transform: "translateY(0px) scale(1)" } },
        {
          at: at(0.5),
          frames: { opacity: 0.95, transform: `translateY(${-10 * amount}px) scale(1.04)` },
        },
        {
          at: end,
          frames: { opacity: 0.8, transform: `translateY(${-40 * amount}px) scale(1.09)` },
        },
        {
          at: exitEnd,
          frames: { opacity: 0.25, transform: `translateY(${-100 * amount}px) scale(1.15)` },
        },
      ]);

      scrub(select(hero.element, ".home-scroll-progress"), [
        { at: 0, frames: { transform: "scaleX(0)" } },
        { at: maximum, frames: { transform: "scaleX(1)" } },
      ]);
    }

    // ---------------------------------------------------------------------
    // 02 — Philosophy: masked editorial lines, staged copy and a rotating star
    // while the scene is held, reversing cleanly on scroll up.
    // ---------------------------------------------------------------------
    const about = chapterMap.get("about");
    if (about) {
      const aboutScene = about.element.querySelector<HTMLElement>(".home-philosophy-scene");
      const phase = scenePhase(about, aboutScene);
      const lines = selectAll(about.element, ".home-statement > span");
      const star = select(about.element, ".home-philosophy-star");

      if (phase.sticky) {
        const enter = phase.enter;
        const enterSpan = Math.max(1, enter.end - enter.start);
        const exitStart = Math.max(phase.pinStart + 1, phase.depart.start);
        const exitEnd = Math.max(exitStart + 1, phase.depart.end);
        const storySpan = Math.max(1, exitStart - phase.pinStart);
        const storyAt = (fraction: number) => phase.pinStart + storySpan * fraction;

        if (lines[0]) {
          scrub(lines[0], [
            {
              at: enter.start,
              frames: {
                opacity: 0.12,
                transform: `translateY(${46 * amount}px)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: enter.start + enterSpan * 0.58,
              frames: {
                opacity: 0.85,
                transform: `translateY(${14 * amount}px)`,
                clipPath: "inset(0 0 14% 0)",
              },
            },
            {
              at: enter.end,
              frames: {
                opacity: 1,
                transform: "translateY(0px)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
            {
              at: exitStart,
              frames: { opacity: 1, transform: "translateY(0px)" },
            },
            {
              at: exitEnd,
              frames: { opacity: 0.32, transform: `translateY(${-34 * amount}px)` },
            },
          ]);
        }
        if (lines[1]) {
          scrub(lines[1], [
            {
              at: enter.start + enterSpan * 0.18,
              frames: {
                opacity: 0.08,
                transform: `translateY(${56 * amount}px) translateX(${direction * 28 * amount}px)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: enter.start + enterSpan * 0.78,
              frames: {
                opacity: 0.8,
                transform: `translateY(${16 * amount}px) translateX(${direction * 8 * amount}px)`,
                clipPath: "inset(0 0 12% 0)",
              },
            },
            {
              at: storyAt(0.06),
              frames: {
                opacity: 1,
                transform: "translateY(0px) translateX(0px)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
            {
              at: exitStart,
              frames: { opacity: 1, transform: "translateY(0px) translateX(0px)" },
            },
            {
              at: exitEnd,
              frames: {
                opacity: 0.3,
                transform: `translateY(${-44 * amount}px) translateX(${-direction * 18 * amount}px)`,
              },
            },
          ]);
        }
        scrub(star, [
          {
            at: enter.start,
            frames: {
              opacity: 0.25,
              transform: `translateY(${40 * amount}px) translateX(${direction * 20 * amount}px) rotate(${-35 * amount}deg) scale(0.72)`,
            },
          },
          {
            at: storyAt(0.12),
            frames: {
              opacity: 1,
              transform: "translateY(0px) translateX(0px) rotate(0deg) scale(1)",
            },
          },
          {
            at: storyAt(0.65),
            frames: {
              opacity: 1,
              transform: `translateY(${-6 * amount}px) rotate(${22 * amount}deg) scale(1.07)`,
            },
          },
          {
            at: exitStart,
            frames: {
              opacity: 1,
              transform: `translateY(${-14 * amount}px) rotate(${34 * amount}deg) scale(1.08)`,
            },
          },
          {
            at: exitEnd,
            frames: {
              opacity: 0.32,
              transform: `translateY(${-52 * amount}px) rotate(${62 * amount}deg) scale(0.86)`,
            },
          },
        ]);

        scrub(select(about.element, ".home-philosophy-scene > .home-container"), [
          {
            at: exitStart,
            frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
          },
          {
            at: exitEnd,
            frames: {
              opacity: 0.42,
              transform: `translateY(${-30 * amount}px) scale(${1 - 0.05 * amount})`,
            },
          },
        ]);

        const copyItems: Array<{
          element: MotionElement | null;
          start: number;
          end: number;
          from: FrameValues;
          clip?: boolean;
        }> = [
          {
            element: select(about.element, ".home-about-margin .home-eyebrow"),
            start: storyAt(0.02),
            end: storyAt(0.16),
            from: { opacity: 0.06, transform: `translateY(${24 * amount}px)` },
          },
          {
            element: select(about.element, ".home-about-margin .home-placeholder-note"),
            start: storyAt(0.08),
            end: storyAt(0.28),
            from: {
              opacity: 0.06,
              transform: `translateY(${28 * amount}px) translateX(${direction * 14 * amount}px)`,
            },
          },
          {
            element: select(about.element, ".home-about-copy > .home-lead"),
            start: storyAt(0.1),
            end: storyAt(0.34),
            from: {
              opacity: 0.06,
              transform: `translateY(${38 * amount}px) scale(${1 - 0.02 * amount})`,
            },
          },
          {
            element: about.element.querySelector<HTMLElement>(".home-about-copy > .home-body"),
            start: storyAt(0.18),
            end: storyAt(0.44),
            from: {
              opacity: 0.05,
              transform: `translateY(${26 * amount}px)`,
            },
            clip: true,
          },
          {
            element: about.element.querySelectorAll<HTMLElement>(".home-about-copy > .home-body")[1] ?? null,
            start: storyAt(0.28),
            end: storyAt(0.54),
            from: {
              opacity: 0.05,
              transform: `translateX(${direction * 22 * amount}px) translateY(${10 * amount}px)`,
            },
          },
          {
            element: select(about.element, ".home-about-copy > .home-text-link"),
            start: storyAt(0.4),
            end: storyAt(0.62),
            from: {
              opacity: 0.05,
              transform: `translateY(${16 * amount}px) scale(0.95)`,
            },
          },
        ];
        for (const item of copyItems) {
          if (!item.element) continue;
          const end = Math.min(item.end, exitStart - 1);
          const startAt = Math.min(item.start, end - 1);
          const keys: Key[] = [
            { at: startAt, frames: item.from },
            {
              at: end,
              frames: {
                opacity: 1,
                transform: "translateY(0px) translateX(0px) scale(1)",
                ...(item.clip ? { clipPath: "inset(0 0 0% 0)" } : {}),
              },
            },
            {
              at: exitStart,
              frames: { opacity: 1, transform: "translateY(0px) translateX(0px) scale(1)" },
            },
            {
              at: exitEnd,
              frames: {
                opacity: 0.35,
                transform: `translateY(${-16 * amount}px) translateX(0px) scale(1)`,
              },
            },
          ];
          if (item.clip) keys[0]!.frames.clipPath = "inset(0 0 100% 0)";
          scrub(item.element, keys);
        }
      } else {
        if (lines[0]) {
          scrub(lines[0], [
            ...elementKeys(
              lines[0],
              { opacity: 0.12, transform: `translateY(${42 * amount}px)` },
              { opacity: 1, transform: "translateY(0px)" },
              { start: 0.86, end: 0.44, clip: true },
            ),
          ]);
        }
        if (lines[1]) {
          scrub(lines[1], [
            {
              at: measure(lines[1]).top - viewport * 0.78,
              frames: {
                opacity: 0.08,
                transform: `translateY(${50 * amount}px) translateX(${direction * 24 * amount}px)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: measure(lines[1]).top - viewport * 0.34,
              frames: {
                opacity: 1,
                transform: "translateY(0px) translateX(0px)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
          ]);
        }
        if (star) {
          scrub(star, [
            {
              at: about.geometry.top - viewport * 0.85,
              frames: {
                opacity: 0.35,
                transform: `translateY(${28 * amount}px) rotate(${-28 * amount}deg) scale(0.8)`,
              },
            },
            {
              at: about.geometry.top + viewport * 0.05,
              frames: {
                opacity: 1,
                transform: "translateY(0px) rotate(0deg) scale(1)",
              },
            },
            {
              at: about.geometry.top + about.geometry.height - viewport * 0.25,
              frames: {
                opacity: 0.75,
                transform: `translateY(${-18 * amount}px) rotate(${38 * amount}deg) scale(1.06)`,
              },
            },
          ]);
        }
        const copyElements = selectAll(about.element, ".home-about-copy > *");
        copyElements.forEach((element, index) => {
          const horizontal = index === 2 ? direction * 22 * amount : 0;
          scrub(
            element,
            elementKeys(
              element,
              {
                opacity: index === 3 ? 0.12 : 0.08,
                transform:
                  index === 3
                    ? `translateY(${16 * amount}px) scale(0.96)`
                    : `translateY(${(28 + index * 4) * amount}px) translateX(${horizontal}px)`,
              },
              {
                opacity: 1,
                transform: "translateY(0px) translateX(0px) scale(1)",
              },
              {
                start: 0.88 - (index % 2) * 0.04,
                end: 0.46 - (index % 2) * 0.05,
                clip: index === 1,
              },
            ),
          );
        });
        for (const element of selectAll(
          about.element,
          ".home-about-margin .home-eyebrow, .home-about-margin .home-placeholder-note",
        )) {
          scrub(
            element,
            elementKeys(
              element,
              {
                opacity: 0.08,
                transform: `translateY(${22 * amount}px)`,
              },
              { opacity: 1, transform: "translateY(0px)" },
              { start: 0.86, end: 0.48 },
            ),
          );
        }
      }
    }

    // ---------------------------------------------------------------------
    // 03 — Services: sticky editorial intro with a scrubbed active service
    // index. Each row moves, dims and brightens independently as it takes focus.
    // ---------------------------------------------------------------------
    const services = chapterMap.get("services");
    if (services && servicesLayout && servicesIntro) {
      const list = servicesLayout.querySelector<HTMLElement>(".home-service-list");
      const rows = selectAll(services.element, ".home-service-list > li");
      if (list && rows.length) {
        const listGeometry = measure(list);
        const lead = desktop ? 0.62 : 0.72;
        const tail = desktop ? 0.28 : mobile ? 0.22 : 0.26;
        const read = range(
          listGeometry.top - viewport * lead,
          listGeometry.top + listGeometry.height - viewport * tail,
        );
        const stageSpan = Math.max(1, read.end - read.start);
        const count = rows.length;

        scrub(select(services.element, ".home-service-progress-fill"), [
          { at: read.start, frames: { transform: "scaleY(0)", opacity: 0.35 } },
          { at: read.end, frames: { transform: "scaleY(1)", opacity: 1 } },
        ]);

        rows.forEach((item, index) => {
          const row = item.querySelector<HTMLElement>(".home-service-row") ?? (item as HTMLElement);
          const rowGeometry = measure(row);
          const segmentStart = read.start + (stageSpan * index) / count;
          const segmentEnd = read.start + (stageSpan * (index + 1)) / count;
          const segmentLength = Math.max(1, segmentEnd - segmentStart);
          const activeStart = segmentStart;
          const activeMid = activeStart + segmentLength * 0.46;
          const activeEnd = segmentEnd;
          // The last capability is the resting state: keep it highlighted
          // through the end of the read and the remaining runway instead of
          // dimming every row while the chapter is still pinned on screen.
          const resting = index === count - 1;
          const enterEnd = Math.min(rowGeometry.top - viewport * 0.5, activeStart);
          const enterStart = Math.min(
            rowGeometry.top - viewport * 0.88,
            enterEnd - viewport * 0.18,
          );
          const color = serviceColors[index % serviceColors.length]!;

          scrub(row, [
            {
              at: enterStart,
              frames: {
                transform: `translateY(${26 * amount}px) scale(0.985)`,
              },
            },
            { at: enterEnd, frames: { transform: "translateY(0px) scale(1)" } },
            {
              at: activeMid,
              frames: {
                transform: `translateY(${-2 * amount}px) scale(1.012)`,
              },
            },
            ...(resting
              ? []
              : [{ at: activeEnd, frames: { transform: "translateY(0px) scale(0.998)" } }]),
          ]);

          scrub(select(row, ".home-service-copy-motion"), [
            {
              at: enterStart,
              frames: { opacity: 0.06, transform: `translateY(${20 * amount}px)` },
            },
            {
              at: enterEnd,
              frames: { opacity: 0.68, transform: "translateY(0px)" },
            },
            {
              at: activeMid,
              frames: { opacity: 1, transform: `translateY(${-2 * amount}px)` },
            },
            ...(resting
              ? []
              : [
                  {
                    at: activeEnd,
                    frames: { opacity: 0.68, transform: "translateY(0px)" },
                  },
                ]),
          ]);

          scrub(select(row, "h3"), [
            {
              at: enterStart,
              frames: {
                transform: `translateX(0px) scale(${1 - 0.015 * amount})`,
              },
            },
            { at: enterEnd, frames: { transform: "translateX(0px) scale(1)" } },
            {
              at: activeMid,
              frames: {
                transform: `translateX(${direction * 5 * amount}px) scale(${1 + 0.02 * amount})`,
              },
            },
            ...(resting
              ? []
              : [{ at: activeEnd, frames: { transform: "translateX(0px) scale(1)" } }]),
          ]);

          scrub(select(row, ".home-service-content p"), [
            { at: enterStart, frames: { transform: `translateY(${16 * amount}px)` } },
            { at: enterEnd, frames: { transform: "translateY(0px)" } },
            {
              at: activeMid,
              frames: { transform: `translateY(${-2 * amount}px)` },
            },
            ...(resting
              ? []
              : [{ at: activeEnd, frames: { transform: "translateY(0px)" } }]),
          ]);

          scrub(select(row, ".home-service-index-motion"), [
            {
              at: enterStart,
              frames: {
                color: mutedColor,
                opacity: 0.35,
                transform: "translateY(0px) scale(0.9)",
              },
            },
            {
              at: enterEnd,
              frames: { color: mutedColor, opacity: 0.62, transform: "translateY(0px) scale(1)" },
            },
            {
              at: activeMid,
              frames: {
                color,
                opacity: 1,
                transform: `translateY(${-2 * amount}px) scale(1.12)`,
              },
            },
            ...(resting
              ? []
              : [
                  {
                    at: activeEnd,
                    frames: {
                      color: mutedColor,
                      opacity: 0.55,
                      transform: "translateY(0px) scale(1)",
                    },
                  },
                ]),
          ]);

          scrub(select(row, ".home-service-arrow"), [
            {
              at: enterStart,
              frames: {
                color: mutedColor,
                opacity: 0.35,
                transform: "translateX(0px) scale(1)",
              },
            },
            {
              at: enterEnd,
              frames: { color: mutedColor, opacity: 0.62, transform: "translateX(0px) scale(1)" },
            },
            {
              at: activeMid,
              frames: {
                color,
                opacity: 1,
                transform: `translateX(${direction * 4 * amount}px) scale(1.08)`,
              },
            },
            ...(resting
              ? []
              : [
                  {
                    at: activeEnd,
                    frames: {
                      color: mutedColor,
                      opacity: 0.55,
                      transform: "translateX(0px) scale(1)",
                    },
                  },
                ]),
          ]);

          scrub(select(item, ".home-service-active-bar"), [
            {
              at: activeStart - segmentLength * 0.3,
              frames: { opacity: 0, transform: "scaleX(0.12)" },
            },
            {
              at: activeStart,
              frames: { opacity: 0.35, transform: "scaleX(0.55)" },
            },
            {
              at: activeMid,
              frames: { opacity: 0.95, transform: "scaleX(1)" },
            },
            ...(resting
              ? []
              : [
                  {
                    at: activeEnd,
                    frames: { opacity: 0.2, transform: "scaleX(0.6)" },
                  },
                  {
                    at: activeEnd + segmentLength * 0.14,
                    frames: { opacity: 0, transform: "scaleX(0.2)" },
                  },
                ]),
          ]);
        });

        if (!mobile) {
          const focusNumbers = selectAll(services.element, ".home-service-focus > span");
          focusNumbers.forEach((number, index) => {
            const segmentStart = read.start + (stageSpan * index) / count;
            const segmentEnd = read.start + (stageSpan * (index + 1)) / count;
            const segmentLength = Math.max(1, segmentEnd - segmentStart);
            const resting = index === count - 1;
            scrub(number, [
              {
                at: segmentStart - segmentLength * 0.15,
                frames: { opacity: 0, transform: "translateY(16px) scale(0.92)" },
              },
              {
                at: segmentStart + segmentLength * 0.18,
                frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
              },
              {
                at: segmentEnd - segmentLength * 0.18,
                frames: { opacity: 1, transform: "translateY(0px) scale(1.04)" },
              },
              ...(resting
                ? []
                : [
                    {
                      at: segmentEnd + segmentLength * 0.15,
                      frames: { opacity: 0, transform: "translateY(-14px) scale(0.95)" },
                    },
                  ]),
            ]);
          });

          const diagram = select(services.element, ".home-service-diagram");
          if (diagram) {
            const introStart = services.geometry.top - viewport * 0.92;
            const introEnd = services.geometry.top - viewport * 0.28;
            scrub(diagram, [
              {
                at: introStart,
                frames: {
                  opacity: 0.1,
                  transform: `translateY(${36 * amount}px) scale(0.94)`,
                },
              },
              {
                at: introEnd,
                frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
              },
              {
                at: services.depart.start,
                frames: { opacity: 1, transform: "translateY(0px) scale(1.02)" },
              },
              {
                at: services.depart.end,
                frames: {
                  opacity: 0.3,
                  transform: `translateY(${-24 * amount}px) scale(1.05)`,
                },
              },
            ]);
            const rings = Array.from(
              diagram.querySelectorAll<MotionElement>(
                ":scope > span:not(.home-service-focus)",
              ),
            ).slice(0, 3);
            rings.forEach((ring, index) => {
              const sign = index % 2 === 0 ? 1 : -1;
              scrub(ring, [
                {
                  at: introStart,
                  frames: {
                    transform: `translateY(${sign * 8 * amount}px) scale(0.94)`,
                  },
                },
                {
                  at: introEnd,
                  frames: { transform: "translateY(0px) scale(1)" },
                },
                {
                  at: services.depart.start,
                  frames: {
                    transform: `translateY(${-sign * (12 + index * 4) * amount}px) scale(${1 + 0.04 + index * 0.015})`,
                  },
                },
                {
                  at: services.depart.end,
                  frames: {
                    transform: `translateY(${-sign * 26 * amount}px) scale(${1 + 0.08 + index * 0.02})`,
                  },
                },
              ]);
            });
          }
        }

        const introChildren = Array.from(
          servicesIntro.querySelectorAll<MotionElement>(":scope > :not(.home-service-diagram)"),
        );
        const introStart = services.geometry.top - viewport * 0.92;
        const introEnd = services.geometry.top - viewport * 0.28;
        const introSpan = Math.max(1, introEnd - introStart);
        introChildren.forEach((child, index) => {
          const startAt = introStart + introSpan * (0.02 + index * 0.06);
          const endAt = Math.min(introEnd, startAt + introSpan * 0.44);
          scrub(child, [
            {
              at: startAt,
              frames: {
                opacity: 0.08,
                transform: `translateY(${(26 + index * 4) * amount}px)`,
              },
            },
            { at: endAt, frames: { opacity: 1, transform: "translateY(0px)" } },
            {
              at: services.depart.start,
              frames: { opacity: 1, transform: "translateY(0px)" },
            },
            {
              at: services.depart.end,
              frames: {
                opacity: 0.35,
                transform: `translateY(${-20 * amount}px)`,
              },
            },
          ]);
        });
      }
    }

    // ---------------------------------------------------------------------
    // 04 — Selected work: staggered metadata reveals, parallax artwork and
    // stacked editorial plates whose masks open, then contract under the next.
    // ---------------------------------------------------------------------
    const work = chapterMap.get("selected-works");
    if (work) {
      const intro = select(work.element, ".home-work-intro");
      if (intro) {
        const children = Array.from(intro.children) as MotionElement[];
        const arriveSpan = Math.max(1, work.arrive.end - work.arrive.start);
        children.forEach((child, index) => {
          const startAt = work.arrive.start + arriveSpan * (0.08 + index * 0.12);
          const endAt = Math.min(work.arrive.end, startAt + arriveSpan * 0.5);
          scrub(child, [
            {
              at: startAt,
              frames: {
                opacity: 0.08,
                transform: `translateY(${(34 - index * 8) * amount}px)`,
              },
            },
            { at: endAt, frames: { opacity: 1, transform: "translateY(0px)" } },
          ]);
        });
      }
      scrub(select(work.element, ".home-work-notice"), [
        {
          at: work.arrive.start + (work.arrive.end - work.arrive.start) * 0.35,
          frames: { opacity: 0.1, transform: `translateY(${16 * amount}px)` },
        },
        {
          at: work.arrive.end,
          frames: { opacity: 1, transform: "translateY(0px)" },
        },
      ]);
      scrub(select(work.element, ".home-work .home-chapter-heading"), [
        {
          at: work.arrive.start,
          frames: { opacity: 0.2, transform: `translateY(${16 * amount}px)` },
        },
        {
          at: work.arrive.start + (work.arrive.end - work.arrive.start) * 0.55,
          frames: { opacity: 1, transform: "translateY(0px)" },
        },
      ]);

      const articleGeometry = articles.map((article) => measure(article));
      const revealContent = (article: HTMLElement, start: number, end: number) => {
        const span = Math.max(1, end - start);
        const at = (fraction: number) => start + span * fraction;
        const group = (
          selector: string,
          from: Partial<Record<Animatable, FrameValue>>,
          to: Partial<Record<Animatable, FrameValue>>,
          fromFraction: number,
          toFraction: number,
        ) => {
          scrub(select(article, selector), [
            { at: at(fromFraction), frames: from },
            { at: at(toFraction), frames: to },
          ]);
        };
        group(
          ".home-project-topline",
          { opacity: 0.12, transform: `translateY(${-10 * amount}px)` },
          { opacity: 1, transform: "translateY(0px)" },
          0.05,
          0.42,
        );
        group(
          ".home-project-badge",
          { opacity: 0, transform: `translateY(${14 * amount}px) scale(0.92)` },
          { opacity: 1, transform: "translateY(0px) scale(1)" },
          0.22,
          0.64,
        );
        group(
          ".home-preview-label",
          { opacity: 0.08, transform: `translateY(${10 * amount}px)` },
          { opacity: 1, transform: "translateY(0px)" },
          0.42,
          0.78,
        );
        group(
          ".home-project-category",
          { opacity: 0.08, transform: `translateY(${14 * amount}px)` },
          { opacity: 1, transform: "translateY(0px)" },
          0.12,
          0.5,
        );
        group(
          ".home-project-meta h3",
          {
            opacity: 0.08,
            transform: `translateY(${24 * amount}px) scale(${1 - 0.03 * amount})`,
          },
          { opacity: 1, transform: "translateY(0px) scale(1)" },
          0.2,
          0.64,
        );
        group(
          ".home-project-number",
          { opacity: 0.1, transform: `translateY(${12 * amount}px)` },
          { opacity: 1, transform: "translateY(0px)" },
          0.34,
          0.72,
        );
        group(
          ".home-project-summary",
          { opacity: 0.06, transform: `translateY(${18 * amount}px)` },
          { opacity: 1, transform: "translateY(0px)" },
          0.48,
          0.92,
        );
      };

      articles.forEach((article, index) => {
        const geometry = articleGeometry[index]!;
        const nextGeometry = articleGeometry[index + 1];
        const mask = select(article, ".home-project-art-mask");
        const art = select(article, ".home-project-art-motion");
        const alternating = index % 2 === 0 ? 1 : -1;
        const topOffset = stickyTop + 8 + index * 8;

        if (stacked && nextGeometry) {
          const pinStart = geometry.top - topOffset;
          const nextPinStart = nextGeometry.top - (stickyTop + 8 + (index + 1) * 8);
          const enterStart = geometry.top - viewport * 0.88;
          const nextEnterStart = nextGeometry.top - viewport * 0.88;
          const enterEnd = Math.min(pinStart + viewport * 0.12, nextEnterStart - 1);
          const recedeStart = Math.max(enterEnd + 1, nextEnterStart);
          const recedeEnd = Math.max(recedeStart + 1, nextPinStart);

          scrub(article, [
            {
              at: enterStart,
              frames: {
                transform: `translateY(${72 * amount}px) scale(${1 - 0.06 * amount})`,
              },
            },
            { at: Math.max(enterStart + 1, enterEnd), frames: { transform: "translateY(0px) scale(1)" } },
            { at: recedeStart, frames: { transform: "translateY(0px) scale(1)" } },
            { at: recedeEnd, frames: { transform: "translateY(0px) scale(0.94)" } },
          ]);

          const openStart = geometry.top - viewport * 0.7;
          const openEnd = Math.max(openStart + 1, pinStart);
          scrub(mask, [
            {
              at: openStart,
              frames: { clipPath: "inset(14% 8% 14% 8%)" },
            },
            {
              at: openStart + (openEnd - openStart) * 0.55,
              frames: { clipPath: "inset(4% 2% 4% 2%)" },
            },
            { at: openEnd, frames: { clipPath: "inset(0% 0% 0% 0%)" } },
            { at: recedeStart, frames: { clipPath: "inset(0% 0% 0% 0%)" } },
            { at: recedeEnd, frames: { clipPath: "inset(8% 5% 8% 5%)" } },
          ]);

          scrub(art, [
            {
              at: openStart,
              frames: {
                transform: `translateY(${alternating * 26 * amount}px) scale(1.1) rotate(${alternating * 1.5}deg)`,
              },
            },
            {
              at: openEnd,
              frames: { transform: "translateY(0px) scale(1.015) rotate(0deg)" },
            },
            {
              at: recedeStart,
              frames: { transform: "translateY(0px) scale(1.015) rotate(0deg)" },
            },
            {
              at: recedeEnd,
              frames: {
                transform: `translateY(${-alternating * 18 * amount}px) scale(1.06) rotate(${-alternating}deg)`,
              },
            },
          ]);

          const contentStart = geometry.top - viewport * 0.74;
          const contentEnd = Math.max(contentStart + 1, pinStart + viewport * 0.18);
          revealContent(article, contentStart, contentEnd);
        } else {
          const enterStart = geometry.top - viewport * 0.84;
          const enterEnd = geometry.top - viewport * 0.34;
          if (mask && desktop) {
            scrub(mask, [
              { at: enterStart, frames: { clipPath: "inset(14% 8% 14% 8%)" } },
              {
                at: enterStart + (enterEnd - enterStart) * 0.58,
                frames: { clipPath: "inset(4% 2% 4% 2%)" },
              },
              { at: enterEnd, frames: { clipPath: "inset(0% 0% 0% 0%)" } },
            ]);
          }
          if (art) {
            scrub(art, [
              {
                at: enterStart,
                frames: {
                  transform: `translateY(${alternating * 24 * amount}px) scale(${desktop ? 1.09 : 1.04}) rotate(${alternating * 1.2}deg)`,
                },
              },
              {
                at: enterEnd,
                frames: { transform: "translateY(0px) scale(1.015) rotate(0deg)" },
              },
            ]);
          }
          revealContent(article, enterStart, enterEnd);
        }
      });
    }

    // ---------------------------------------------------------------------
    // 05 — Workflow: a scroll-filled connector, travelling marker and staged
    // active states whose numbers, titles and descriptions transform separately.
    // ---------------------------------------------------------------------
    const workflow = chapterMap.get("workflow");
    if (workflow) {
      const processScene = workflow.element.querySelector<HTMLElement>(".home-process-scene");
      const phase = scenePhase(workflow, processScene);
      const track = select(workflow.element, ".home-process-track");
      if (track) {
        const trackGeometry = measure(track);
        const timeline = phase.sticky
          ? range(phase.pinStart, phase.pinEnd)
          : range(
              trackGeometry.top - viewport * 0.75,
              trackGeometry.top + trackGeometry.height - viewport * 0.35,
            );
        const timelineSpan = Math.max(1, timeline.end - timeline.start);

        scrub(select(track, mobile ? ".home-process-mobile-fill" : ".home-process-fill"), [
          {
            at: timeline.start,
            frames: { transform: mobile ? "scaleY(0)" : "scaleX(0)" },
          },
          {
            at: timeline.end,
            frames: { transform: mobile ? "scaleY(1)" : "scaleX(1)" },
          },
        ]);

        const marker = select(track, ".home-process-marker");
        if (marker && !mobile) {
          scrub(marker, [
            { at: timeline.start, frames: { opacity: 1, transform: "translateX(0px)" } },
            {
              at: timeline.end,
              frames: {
                opacity: 1,
                transform: `translateX(${direction * Math.max(0, trackGeometry.width - 8)}px)`,
              },
            },
          ]);
        }

        const stages = selectAll(track, ":scope > ol > li");
        const count = stages.length;
        stages.forEach((stage, index) => {
          const stageGeometry = measure(stage);
          const stageStart = timeline.start + (timelineSpan * index) / count;
          const stageEnd = timeline.start + (timelineSpan * (index + 1)) / count;
          const stageLength = Math.max(1, stageEnd - stageStart);
          const entranceStart = stageGeometry.top - viewport * 0.9;
          const entranceEnd = Math.max(
            entranceStart + 1,
            Math.min(stageStart, entranceStart + viewport * (0.3 + (index % 4) * 0.035)),
          );
          const activePeak = stageStart + stageLength * 0.45;
          const activeOff = stageEnd - stageLength * 0.04;
          const last = index === count - 1;

          const buildKeys = (
            entrance: FrameValues,
            inactive: FrameValues,
            active: FrameValues,
          ): Key[] => {
            const keys: Key[] = [
              { at: entranceStart, frames: entrance },
              { at: entranceEnd, frames: inactive },
            ];
            if (stageStart > entranceEnd + 0.5) {
              keys.push({ at: stageStart, frames: inactive });
            }
            keys.push({ at: activePeak, frames: active });
            if (last) keys.push({ at: timeline.end, frames: active });
            else {
              keys.push({ at: activeOff, frames: active });
              keys.push({ at: stageEnd, frames: inactive });
            }
            return keys;
          };

          scrub(select(stage, ".home-process-node > span"), [
            ...buildKeys(
              {
                color: mutedColor,
                opacity: 0.08,
                transform: `translateY(${22 * amount}px) scale(0.9)`,
              },
              { color: mutedColor, opacity: 0.42, transform: "translateY(0px) scale(0.94)" },
              {
                color: accentColor,
                opacity: 1,
                transform: `translateY(${-4 * amount}px) scale(1.06)`,
              },
            ),
          ]);

          scrub(select(stage, "h3"), [
            ...buildKeys(
              {
                color: foregroundColor,
                opacity: 0.08,
                transform: `translateY(${20 * amount}px)`,
              },
              { color: foregroundColor, opacity: 0.5, transform: "translateY(0px)" },
              {
                color: accentColor,
                opacity: 1,
                transform: `translateY(${-4 * amount}px)`,
              },
            ),
          ]);

          scrub(select(stage, "p"), [
            ...buildKeys(
              {
                opacity: 0.06,
                transform: `translateY(${14 * amount}px)`,
              },
              { opacity: 0.5, transform: "translateY(0px)" },
              { opacity: 1, transform: `translateY(${-2 * amount}px)` },
            ),
          ]);

          if (!mobile) {
            scrub(select(stage, ".home-process-node > i"), [
              ...buildKeys(
                { opacity: 0.18, transform: "scale(0.6)" },
                { opacity: 0.45, transform: "scale(0.8)" },
                { opacity: 1, transform: `scale(${1.32 + 0.06 * amount})` },
              ),
            ]);
          }
        });
      }

      const heading = select(workflow.element, ".home-process-heading");
      if (heading) {
        const children = Array.from(heading.children) as MotionElement[];
        const span = Math.max(1, workflow.arrive.end - workflow.arrive.start);
        children.forEach((child, index) => {
          const startAt = workflow.arrive.start + span * (0.06 + index * 0.12);
          const endAt = Math.min(workflow.arrive.end, startAt + span * 0.5);
          scrub(child, [
            {
              at: startAt,
              frames: {
                opacity: 0.08,
                transform: `translateY(${(32 - index * 8) * amount}px)`,
              },
            },
            { at: endAt, frames: { opacity: 1, transform: "translateY(0px)" } },
          ]);
        });
      }
      const note = select(workflow.element, ".home-process-note");
      if (note) {
        scrub(
          note,
          elementKeys(
            note,
            { opacity: 0.12, transform: `translateY(${14 * amount}px)` },
            { opacity: 1, transform: "translateY(0px)" },
            { start: 0.88, end: 0.5 },
          ),
        );
      }
      if (phase.sticky) {
        const exitStart = Math.max(phase.pinStart + 1, phase.depart.start);
        const exitEnd = Math.max(exitStart + 1, phase.depart.end);
        scrub(select(workflow.element, ".home-process-scene > .home-container"), [
          { at: exitStart, frames: { opacity: 1, transform: "translateY(0px) scale(1)" } },
          {
            at: exitEnd,
            frames: {
              opacity: 0.35,
              transform: `translateY(${-28 * amount}px) scale(${1 - 0.04 * amount})`,
            },
          },
        ]);
      }
    }

    // ---------------------------------------------------------------------
    // 06 — Contact: masked headline, moving sign and drifting circular artwork
    // resolve into the closing composition; the footer enters as its last beat.
    // ---------------------------------------------------------------------
    const contact = chapterMap.get("home-contact");
    if (contact) {
      const contactScene = contact.element.querySelector<HTMLElement>(".home-contact-scene");
      const phase = scenePhase(contact, contactScene);
      const titleLines = selectAll(contact.element, ".home-contact-title > span");
      const mark = select(contact.element, ".home-contact-mark");
      const art = select(contact.element, ".home-contact-art");
      const shapes = art
        ? Array.from(art.querySelectorAll<MotionElement>(":scope > span")).slice(0, 3)
        : [];

      if (phase.sticky) {
        const enter = phase.enter;
        const enterSpan = Math.max(1, enter.end - enter.start);
        const holdSpan = Math.max(1, phase.pinEnd - phase.pinStart);
        const storyAt = (fraction: number) => phase.pinStart + holdSpan * fraction;

        if (titleLines[0]) {
          scrub(titleLines[0], [
            {
              at: enter.start,
              frames: {
                opacity: 0.08,
                transform: `translateY(${64 * amount}px) scale(1.04)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: enter.start + enterSpan * 0.55,
              frames: {
                opacity: 0.85,
                transform: `translateY(${16 * amount}px) scale(1.01)`,
                clipPath: "inset(0 0 12% 0)",
              },
            },
            {
              at: phase.pinStart,
              frames: {
                opacity: 1,
                transform: "translateY(0px) scale(1)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
            {
              at: storyAt(0.55),
              frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
            },
            {
              at: phase.pinEnd,
              frames: {
                opacity: 1,
                transform: `translateY(${-12 * amount}px) scale(${1 - 0.045 * amount})`,
              },
            },
          ]);
        }
        if (titleLines[1]) {
          scrub(titleLines[1], [
            {
              at: enter.start + enterSpan * 0.12,
              frames: {
                opacity: 0.05,
                transform: `translateY(${72 * amount}px) translateX(${direction * 44 * amount}px)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: enter.start + enterSpan * 0.78,
              frames: {
                opacity: 0.85,
                transform: `translateY(${18 * amount}px) translateX(${direction * 14 * amount}px)`,
                clipPath: "inset(0 0 14% 0)",
              },
            },
            {
              at: storyAt(0.08),
              frames: {
                opacity: 1,
                transform: "translateY(0px) translateX(0px)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
            {
              at: storyAt(0.55),
              frames: {
                opacity: 1,
                transform: `translateY(${-2 * amount}px) translateX(${direction * -4 * amount}px)`,
              },
            },
            {
              at: phase.pinEnd,
              frames: {
                opacity: 1,
                transform: `translateY(${-24 * amount}px) translateX(${direction * -14 * amount}px) scale(${1 - 0.04 * amount})`,
              },
            },
          ]);
        }
        scrub(mark, [
          {
            at: enter.start,
            frames: {
              opacity: 0.1,
              transform: `translateY(${30 * amount}px) rotate(${-50 * amount}deg) scale(0.6)`,
            },
          },
          {
            at: phase.pinStart,
            frames: { opacity: 1, transform: "translateY(0px) rotate(0deg) scale(1)" },
          },
          {
            at: storyAt(0.5),
            frames: {
              opacity: 1,
              transform: `translateY(0px) rotate(${18 * amount}deg) scale(1.08)`,
            },
          },
          {
            at: phase.pinEnd,
            frames: {
              opacity: 1,
              transform: `translateY(${-8 * amount}px) rotate(0deg) scale(1)`,
            },
          },
        ]);

        const revealContactBlock = (
          element: MotionElement | null,
          startFraction: number,
          endFraction: number,
          from: FrameValues,
        ) => {
          if (!element) return;
          scrub(element, [
            { at: storyAt(startFraction), frames: from },
            {
              at: storyAt(endFraction),
              frames: { opacity: 1, transform: "translateY(0px) translateX(0px) scale(1)" },
            },
            {
              at: phase.pinEnd,
              frames: { opacity: 1, transform: "translateY(0px) translateX(0px) scale(1)" },
            },
          ]);
        };

        revealContactBlock(
          select(contact.element, ".home-contact-description"),
          0.06,
          0.32,
          { opacity: 0.05, transform: `translateY(${28 * amount}px)` },
        );
        revealContactBlock(select(contact.element, ".home-contact-note"), 0.14, 0.42, {
          opacity: 0.08,
          transform: `translateY(${20 * amount}px)`,
        });
        const cta = select(contact.element, ".home-contact-link");
        if (cta) {
          scrub(cta, [
            {
              at: storyAt(0.22),
              frames: {
                opacity: 0.05,
                transform: `translateY(${38 * amount}px) scale(0.96)`,
              },
            },
            {
              at: storyAt(0.5),
              frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
            },
            {
              at: storyAt(0.66),
              frames: { opacity: 1, transform: "translateY(0px) scale(1.015)" },
            },
            {
              at: phase.pinEnd,
              frames: { opacity: 1, transform: "translateY(0px) scale(1)" },
            },
          ]);
        }
        revealContactBlock(select(contact.element, ".home-contact-signoff"), 0.5, 0.78, {
          opacity: 0.1,
          transform: `translateY(${18 * amount}px)`,
        });

        scrub(art, [
          {
            at: enter.start,
            frames: { transform: `scale(1.08) translateY(${40 * amount}px)` },
          },
          { at: phase.pinStart, frames: { transform: "scale(1) translateY(0px)" } },
          {
            at: phase.pinEnd,
            frames: { transform: `scale(1.05) translateY(${-30 * amount}px)` },
          },
          {
            at: maximum,
            frames: { transform: `scale(1.09) translateY(${-50 * amount}px)` },
          },
        ]);
        shapes.forEach((shape, index) => {
          const sign = index % 2 === 0 ? 1 : -1;
          const scale = 0.7 + index * 0.08;
          scrub(shape, [
            {
              at: enter.start,
              frames: {
                transform: `translate(0px, 0px) rotate(0deg) scale(${scale - 0.06})`,
                opacity: 0.02,
              },
            },
            {
              at: phase.pinStart,
              frames: {
                transform: `translate(${direction * 20 * amount * sign}px, ${-10 * amount * sign}px) rotate(${25 * amount * sign}deg) scale(1)`,
                opacity: 0.18 - index * 0.03,
              },
            },
            {
              at: phase.pinEnd,
              frames: {
                transform: `translate(${direction * -18 * amount * sign}px, ${24 * amount * sign}px) rotate(${58 * amount * sign}deg) scale(${1.1 + index * 0.04})`,
                opacity: 0.14 - index * 0.02,
              },
            },
            {
              at: maximum,
              frames: {
                transform: `translate(${direction * -30 * amount * sign}px, ${40 * amount * sign}px) rotate(${90 * amount * sign}deg) scale(${1.18 + index * 0.06})`,
                opacity: 0.1 - index * 0.015,
              },
            },
          ]);
        });
      } else {
        titleLines.forEach((line, index) => {
          const geometry = measure(line);
          const startAt = geometry.top - viewport * (index === 0 ? 0.88 : 0.82);
          const endAt = geometry.top - viewport * (index === 0 ? 0.4 : 0.34);
          const later = Math.max(endAt + 1, contact.geometry.bottom - viewport * 0.25);
          scrub(line, [
            {
              at: startAt,
              frames: {
                opacity: 0.08,
                transform:
                  index === 0
                    ? `translateY(${52 * amount}px) scale(1.03)`
                    : `translateY(${58 * amount}px) translateX(${direction * 28 * amount}px)`,
                clipPath: "inset(0 0 100% 0)",
              },
            },
            {
              at: endAt,
              frames: {
                opacity: 1,
                transform: "translateY(0px) translateX(0px) scale(1)",
                clipPath: "inset(0 0 0% 0)",
              },
            },
            {
              at: later,
              frames: {
                opacity: 0.92,
                transform:
                  index === 0
                    ? `translateY(${-8 * amount}px) scale(${1 - 0.02 * amount})`
                    : `translateY(${-10 * amount}px) translateX(${direction * -8 * amount}px)`,
              },
            },
          ]);
        });
        if (mark) {
          const [first, second] = elementKeys(
            mark,
            {
              opacity: 0.1,
              transform: `translateY(${26 * amount}px) rotate(${-38 * amount}deg) scale(0.7)`,
            },
            { opacity: 1, transform: "translateY(0px) rotate(0deg) scale(1)" },
            { start: 0.86, end: 0.48 },
          );
          if (first && second) scrub(mark, [first, second]);
        }
        const contactBlocks: Array<{
          selector: string;
          from: FrameValues;
          offset?: number;
        }> = [
          {
            selector: ".home-contact-description",
            from: { opacity: 0.06, transform: `translateY(${24 * amount}px)` },
          },
          {
            selector: ".home-contact-note",
            from: { opacity: 0.06, transform: `translateY(${18 * amount}px)` },
            offset: 0.03,
          },
          {
            selector: ".home-contact-link",
            from: {
              opacity: 0.06,
              transform: `translateY(${30 * amount}px) scale(0.96)`,
            },
            offset: 0.04,
          },
          {
            selector: ".home-contact-signoff",
            from: { opacity: 0.08, transform: `translateY(${16 * amount}px)` },
            offset: 0.02,
          },
        ];
        for (const block of contactBlocks) {
          const element = select(contact.element, block.selector);
          if (!element) continue;
          scrub(
            element,
            elementKeys(
              element,
              block.from,
              { opacity: 1, transform: "translateY(0px) translateX(0px) scale(1)" },
              { start: 0.88 - (block.offset ?? 0), end: 0.5 - (block.offset ?? 0) },
            ),
          );
        }
        if (art) {
          const span = Math.max(1, contact.geometry.height);
          const start = contact.geometry.top - viewport * 0.85;
          const mid = contact.geometry.top + span * 0.4;
          const end = contact.geometry.bottom - viewport * 0.2;
          scrub(art, [
            { at: start, frames: { transform: `scale(1.06) translateY(${30 * amount}px)` } },
            { at: mid, frames: { transform: "scale(1) translateY(0px)" } },
            { at: end, frames: { transform: `scale(1.05) translateY(${-24 * amount}px)` } },
          ]);
          shapes.forEach((shape, index) => {
            const sign = index % 2 === 0 ? 1 : -1;
            scrub(shape, [
              {
                at: start,
                frames: {
                  transform: `translate(0px, 0px) rotate(0deg) scale(0.78)`,
                  opacity: 0.04,
                },
              },
              {
                at: mid,
                frames: {
                  transform: `translate(${direction * 14 * amount * sign}px, ${-8 * amount * sign}px) rotate(${20 * amount * sign}deg) scale(1)`,
                  opacity: 0.16 - index * 0.03,
                },
              },
              {
                at: end,
                frames: {
                  transform: `translate(${direction * -12 * amount * sign}px, ${16 * amount * sign}px) rotate(${42 * amount * sign}deg) scale(${1.06 + index * 0.03})`,
                  opacity: 0.11 - index * 0.02,
                },
              },
            ]);
          });
        }
      }
    }

    if (footer && footerGeometry) {
      const footerReveal = range(
        footerGeometry.top - viewport * 0.92,
        footerGeometry.top - viewport * 0.35,
      );
      const footerSpan = Math.max(1, footerReveal.end - footerReveal.start);
      const topGroups = selectAll(footer, ":scope > div:first-child > *");
      const bottom = select(footer, ":scope > div:last-child");
      topGroups.forEach((group, index) => {
        const startAt = footerReveal.start + footerSpan * Math.min(0.45, index * 0.08);
        const endAt = Math.min(footerReveal.end, startAt + footerSpan * 0.5);
        scrub(group, [
          {
            at: startAt,
            frames: {
              opacity: 0.15,
              transform: `translateY(${-(18 + index * 4) * amount}px)`,
            },
          },
          { at: endAt, frames: { opacity: 1, transform: "translateY(0px)" } },
        ]);
      });
      if (bottom) {
        scrub(bottom, [
          {
            at: footerReveal.start + footerSpan * 0.25,
            frames: { opacity: 0.2, transform: `translateY(${-10 * amount}px)` },
          },
          { at: footerReveal.end, frames: { opacity: 1, transform: "translateY(0px)" } },
        ]);
      }
    }

    // Observe layout owners, never animated art or text. Comparing sizes ignores
    // initial notifications and transform/sticky position changes, preventing loops.
    const layoutOwners: Element[] = [
      root,
      document.body,
      ...chapters.map((chapter) => chapter.element),
      ...scenes,
      ...articles,
    ];
    if (header) layoutOwners.push(header);
    if (footer) layoutOwners.push(footer);
    for (const element of layoutOwners) {
      if (observed.has(element)) continue;
      observed.set(element, undefined);
      resizeObserver?.observe(element);
    }
    for (const element of observed.keys()) {
      if (!layoutOwners.includes(element)) {
        resizeObserver?.unobserve(element);
        observed.delete(element);
      }
    }

    positionOverrides.forEach(({ element, value }) => {
      if (value) element.style.setProperty("position", value);
      else element.style.removeProperty("position");
    });
  };

  const schedule = () => {
    if (disposed || reduced.matches || refreshFrame) return;
    refreshFrame = window.requestAnimationFrame(refresh);
  };
  const resizeObserver =
    typeof window.ResizeObserver === "function"
      ? new window.ResizeObserver((entries) => {
          let changed = false;
          for (const entry of entries) {
            const previous = observed.get(entry.target);
            const { width, height } = entry.contentRect;
            if (
              previous &&
              (Math.abs(previous.width - width) > 0.5 || Math.abs(previous.height - height) > 0.5)
            ) {
              changed = true;
            }
            observed.set(entry.target, { width, height });
          }
          if (changed) schedule();
        })
      : undefined;
  const preferenceChanged = () => {
    if (reduced.matches) disable();
    else schedule();
  };

  reduced.addEventListener("change", preferenceChanged);
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  document.fonts?.addEventListener("loadingdone", schedule);
  void document.fonts?.ready.then(() => {
    if (!disposed) schedule();
  });
  refresh();

  return () => {
    if (disposed) return;
    disposed = true;
    if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
    resizeObserver?.disconnect();
    observed.clear();
    reduced.removeEventListener("change", preferenceChanged);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("pageshow", schedule);
    document.fonts?.removeEventListener("loadingdone", schedule);
    restore();
    styles.clear();
    attributes.clear();
  };
}
