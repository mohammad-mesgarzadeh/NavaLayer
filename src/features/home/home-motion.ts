import { animate, getElementNode, scroll, type DOMKeyframesDefinition } from "motion";

type MotionElement = HTMLElement | SVGElement;
type Frames = Partial<Record<"transform" | "opacity" | "clipPath", (string | number)[]>>;
type Range = { start: number; end: number };
type Geometry = { top: number; bottom: number; height: number };
type Chapter = { element: HTMLElement; geometry: Geometry; incoming: Range; outgoing: Range };

const chapterIds = [
  "introduction",
  "about",
  "services",
  "selected-works",
  "workflow",
  "home-contact",
] as const;

const cssProperty = (property: string) => (property === "clipPath" ? "clip-path" : property);
const clamp = (value: number, maximum: number) => Math.min(maximum, Math.max(0, value));
const vertical = (y: number) => `translateY(${y}px)`;

/** Imperative enhancement of server-rendered chapters; never owns the scroller. */
export function createHomeMotion(root: HTMLElement): () => void {
  const document = root.ownerDocument;
  const window = document.defaultView;
  if (!window) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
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
  rememberAttribute(root, "data-home-motion");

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
    return { top, bottom: top + rect.height, height: rect.height };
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
    const entries = Object.entries(frames);
    for (const [property] of entries) {
      rememberStyle(element, cssProperty(property));
      if (property === "transform") {
        // Full transform keyframes avoid Motion's component-transform state, but keep
        // individual properties in the ledger too for exact cancellation restoration.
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

    // Padding a measured range onto the *document* timeline is equivalent to
    // offset: ["<start>px 0px", "<end>px 0px"], without forcing Motion's JS fallback.
    // No target rect, React state, spring or controller layout read is used on scroll.
    const control = animate(element, padded, { duration: 1, ease: "linear", times });
    // Let scroll() own playback timing. Native WAAPI timelines keep the
    // animation's play state, so pausing first would freeze it at its initial
    // frame; when Motion falls back to JS scroll observation, scroll() pauses
    // the animation itself and scrubs its time.
    const stopScroll = scroll(control);
    stops.push(() => {
      stopScroll();
      control.cancel();
      // Motion 15 queues value renders separately from playback. Unbind only
      // our keys so a pending render cannot overwrite restored inline styles.
      const node = getElementNode(element);
      for (const [property] of entries) node.removeValue(property);
    });
  };
  const bindRange = (element: MotionElement | null, frames: Frames, bounds: Range) =>
    bind(element, frames, [bounds.start, bounds.end]);
  const select = (element: Element, selector: string) =>
    element.querySelector<MotionElement>(selector);
  const selectAll = (element: Element, selector: string) =>
    Array.from(element.querySelectorAll<MotionElement>(selector));

  const disable = () => {
    if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
    restore();
    writeAttribute(root, "data-home-motion", null);
    root
      .querySelectorAll<HTMLElement>(".home-hero-scene, .home-philosophy-scene")
      .forEach((scene) => {
        writeAttribute(scene, "data-home-sticky", null);
      });
  };

  const attachCursor = (diagram: MotionElement, mobile: boolean) => {
    if (mobile || !finePointer.matches) return;
    const rings = selectAll(diagram, ":scope > span").slice(0, 3);
    if (!rings.length) return;
    const rect = diagram.getBoundingClientRect();
    const left = rect.left + window.scrollX;
    const top = rect.top + window.scrollY;
    const width = rect.width;
    const height = rect.height;
    if (!width || !height) return;
    rings.forEach((ring) => rememberStyle(ring, "transform"));
    let pointerFrame = 0;
    let x = 0;
    let y = 0;
    const render = () => {
      pointerFrame = 0;
      rings.forEach((ring, index) => {
        const distance = 5 + index * 3;
        writeStyle(ring, "transform", `translate(${x * distance}px, ${y * distance}px)`);
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      x = Math.min(1, Math.max(-1, ((event.clientX + window.scrollX - left) / width - 0.5) * 2));
      y = Math.min(1, Math.max(-1, ((event.clientY + window.scrollY - top) / height - 0.5) * 2));
      if (!pointerFrame) pointerFrame = window.requestAnimationFrame(render);
    };
    const leave = () => {
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      x = y = 0;
      render();
    };
    diagram.addEventListener("pointermove", move as EventListener);
    diagram.addEventListener("pointerleave", leave);
    diagram.addEventListener("pointercancel", leave);
    stops.push(() => {
      if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
      diagram.removeEventListener("pointermove", move as EventListener);
      diagram.removeEventListener("pointerleave", leave);
      diagram.removeEventListener("pointercancel", leave);
    });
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
    const amount = mobile ? 0.25 : desktop ? 1 : 0.5;
    writeAttribute(root, "data-home-motion", mobile ? "mobile" : desktop ? "desktop" : "tablet");

    const header = document.querySelector<HTMLElement>("header");
    const headerHeight = header?.getBoundingClientRect().height ?? 0;
    const rootFontSize =
      Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const stickyTop = headerHeight + rootFontSize;
    const scenes = Array.from(
      root.querySelectorAll<HTMLElement>(".home-hero-scene, .home-philosophy-scene"),
    );
    // Removing the sticky opt-in before measuring gives the complete natural wrapper.
    // Only attributes/top are written, not glyph sizes or wrapper dimensions.
    scenes.forEach((scene) => writeAttribute(scene, "data-home-sticky", null));
    const fits = scenes.map(
      (scene) => scene.getBoundingClientRect().height <= viewport - stickyTop - 24,
    );
    scenes.forEach((scene, index) => {
      if (desktop && viewport >= 672 && fits[index]) {
        writeStyle(scene, "--home-sticky-top", `${stickyTop}px`);
        writeAttribute(scene, "data-home-sticky", "true");
      }
    });

    const scrollingElement = document.scrollingElement ?? document.documentElement;
    maximum = Math.max(0, scrollingElement.scrollHeight - viewport);
    const footer = document.querySelector<HTMLElement>('body > footer > [data-slot="container"]');
    const footerGeometry = footer ? measure(footer) : undefined;
    const chapters = new Map<string, Chapter>();
    for (const id of chapterIds) {
      const element = root.querySelector<HTMLElement>(`#${id}[data-home-chapter]`);
      if (!element) continue;
      const geometry = measure(element);
      const incoming = range(geometry.top - viewport * 0.85, geometry.top - viewport * 0.35);
      chapters.set(id, { element, geometry, incoming, outgoing: range(maximum, maximum) });
    }
    chapterIds.forEach((id, index) => {
      const chapter = chapters.get(id);
      const next = chapters.get(chapterIds[index + 1] ?? "");
      if (chapter && next) chapter.outgoing = next.incoming;
    });
    const lastChapter = chapters.get("home-contact");
    if (lastChapter && footerGeometry) {
      lastChapter.outgoing = range(
        footerGeometry.top - viewport * 0.85,
        footerGeometry.top - viewport * 0.35,
      );
    }
    const scenePositions = (chapter: Chapter) => [
      chapter.incoming.start,
      chapter.incoming.end,
      chapter.outgoing.start,
      chapter.outgoing.end,
    ];
    const entrance = (geometry: Geometry) =>
      range(geometry.top - viewport * 0.85, geometry.top - viewport * 0.4);

    // Each seam has one shared document-space range: incoming atmosphere and
    // bridge blend while the outgoing scene's decorative art resolves.
    chapterIds.forEach((id, index) => {
      const chapter = chapters.get(id);
      if (!chapter || index === 0) return;
      const contact = id === "home-contact";
      bind(
        select(chapter.element, ":scope > .home-scene-atmosphere"),
        {
          opacity: contact ? [0.04, 0.16, 0.16, 0.04] : [0.12, 0.62, 0.62, 0.14],
          transform: [vertical(18 * amount), vertical(0), vertical(0), vertical(-18 * amount)],
        },
        scenePositions(chapter),
      );
      const previous = chapterIds[index - 1];
      bindRange(
        select(chapter.element, `:scope > .home-scene-bridge[data-home-bridge="${previous}"]`),
        {
          opacity: [contact ? 0.18 : 0.7, 0],
          transform: [vertical(22 * amount), vertical(-12 * amount)],
        },
        chapter.incoming,
      );
    });

    const hero = chapters.get("introduction");
    if (hero) {
      const start = clamp(hero.geometry.top - headerHeight, maximum);
      const settle = Math.min(hero.outgoing.start, start + viewport * 0.25);
      const positions = [start, settle, hero.outgoing.start, hero.outgoing.end];
      selectAll(hero.element, ".home-hero-title > span").forEach((line, index) => {
        bind(
          line,
          {
            transform: [
              vertical((10 + index * 3) * amount),
              vertical(0),
              vertical(0),
              vertical(-20 * amount),
            ],
          },
          positions,
        );
      });
      bind(
        select(hero.element, ".home-layer-art"),
        {
          transform: mobile
            ? [vertical(6), vertical(0), vertical(0), vertical(-9)]
            : [
                `translateY(${18 * amount}px) scale(${desktop ? 0.97 : 0.99}) rotate(${-3 * amount}deg)`,
                "translateY(0px) scale(1) rotate(0deg)",
                "translateY(0px) scale(1) rotate(0deg)",
                `translateY(${-56 * amount}px) scale(${desktop ? 1.055 : 1.025}) rotate(${3 * amount}deg)`,
              ],
        },
        positions,
      );
      for (const [selector, direction] of [
        [".home-ribbon-back", -1],
        [".home-ribbon-front", 1],
      ] as const) {
        const ribbon = select(hero.element, selector);
        if (ribbon && !mobile) {
          writeStyle(ribbon, "transform-origin", "50% 50%");
          writeStyle(ribbon, "transform-box", "fill-box");
        }
        bind(
          ribbon,
          {
            transform: mobile
              ? [vertical(direction * 3), vertical(0), vertical(0), vertical(-direction * 4)]
              : [
                  `translateY(${direction * 10 * amount}px) rotate(${direction * 4 * amount}deg)`,
                  "translateY(0px) rotate(0deg)",
                  "translateY(0px) rotate(0deg)",
                  `translateY(${-direction * 14 * amount}px) rotate(${-direction * 7 * amount}deg)`,
                ],
          },
          positions,
        );
      }
      bind(
        select(hero.element, ".home-hero-glow"),
        {
          opacity: [0.55, 0.9, 0.9, 0.2],
          transform: [vertical(8 * amount), vertical(0), vertical(0), vertical(-24 * amount)],
        },
        positions,
      );
      bindRange(
        select(hero.element, ".home-scroll-progress"),
        {
          transform: ["scaleX(0)", "scaleX(1)"],
        },
        range(0, maximum),
      );
    }

    const philosophy = chapters.get("about");
    if (philosophy) {
      selectAll(philosophy.element, ".home-statement > span").forEach((line, index) => {
        bindRange(
          line,
          { transform: [vertical((14 - index * 3) * amount), vertical(0)] },
          philosophy.incoming,
        );
      });
      bind(
        select(philosophy.element, ".home-philosophy-star"),
        {
          transform: mobile
            ? [vertical(6), vertical(0), vertical(0), vertical(-6)]
            : [
                `translateY(${20 * amount}px) rotate(${-24 * amount}deg)`,
                "translateY(0px) rotate(0deg)",
                "translateY(0px) rotate(0deg)",
                `translateY(${-28 * amount}px) rotate(${40 * amount}deg)`,
              ],
          opacity: [0.65, 1, 1, 0.45],
        },
        scenePositions(philosophy),
      );
    }

    const services = chapters.get("services");
    if (services) {
      const rows = Array.from(services.element.querySelectorAll<HTMLElement>("li[data-service]"));
      const rowGeometry = rows.map(measure);
      rows.forEach((row, index) => {
        const bounds = entrance(rowGeometry[index]!);
        bindRange(
          select(row, ".home-service-index-motion"),
          {
            transform: [vertical(9 * amount), vertical(0)],
          },
          bounds,
        );
        bindRange(
          select(row, ".home-service-copy-motion"),
          {
            transform: [vertical(12 * amount), vertical(0)],
          },
          bounds,
        );
      });
      const diagram = select(services.element, ".home-service-diagram");
      if (diagram && !mobile) {
        // Cache cursor geometry before its decorative parent starts moving.
        attachCursor(diagram, mobile);
        bind(
          diagram,
          {
            transform: [vertical(20 * amount), vertical(0), vertical(0), vertical(-20 * amount)],
            opacity: [0.75, 1, 1, 0.5],
          },
          scenePositions(services),
        );
      }
    }

    const work = chapters.get("selected-works");
    if (work) {
      const articles = Array.from(
        work.element.querySelectorAll<HTMLElement>("article.home-project"),
      );
      const articleGeometry = articles.map(measure);
      articles.forEach((article, index) => {
        const bounds = entrance(articleGeometry[index]!);
        if (desktop && index < 3) {
          bind(
            select(article, ".home-project-art-mask"),
            {
              clipPath: ["inset(12% 7% 12% 7%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
            },
            [bounds.start, bounds.start + (bounds.end - bounds.start) * 0.5, bounds.end],
          );
        }
        bind(
          select(article, ".home-project-art-motion"),
          {
            transform: mobile
              ? [vertical(6), vertical(0), vertical(0), vertical(-6)]
              : [
                  `translateY(${(index % 2 ? -20 : 24) * amount}px) scale(${desktop ? 1.045 : 1.02})`,
                  "translateY(0px) scale(1.015)",
                  "translateY(0px) scale(1.015)",
                  `translateY(${(index % 2 ? 22 : -28) * amount}px) scale(${desktop ? 1.06 : 1.025})`,
                ],
          },
          [bounds.start, bounds.end, work.outgoing.start, work.outgoing.end],
        );
        bindRange(
          select(article, ".home-project-meta"),
          {
            transform: [vertical(10 * amount), vertical(0)],
          },
          bounds,
        );
      });
    }

    const workflow = chapters.get("workflow");
    if (workflow) {
      const track = select(workflow.element, ".home-process-track");
      if (track) {
        const geometry = measure(track);
        const bounds = range(geometry.top - viewport * 0.75, geometry.bottom - viewport * 0.35);
        bindRange(
          select(track, mobile ? ".home-process-mobile-fill" : ".home-process-fill"),
          {
            transform: mobile ? ["scaleY(0)", "scaleY(1)"] : ["scaleX(0)", "scaleX(1)"],
          },
          bounds,
        );
        const stages = selectAll(track, ":scope > ol > li");
        const stageGeometry = stages.map(measure);
        stages.forEach((stage, index) => {
          const stageRange = mobile
            ? entrance(stageGeometry[index]!)
            : range(
                bounds.start + ((bounds.end - bounds.start) * index) / stages.length,
                bounds.start + ((bounds.end - bounds.start) * (index + 1)) / stages.length,
              );
          bindRange(
            select(stage, ".home-process-node > span"),
            {
              transform: [vertical(10 * amount), vertical(0)],
            },
            stageRange,
          );
          bindRange(
            select(stage, "h3"),
            {
              transform: [vertical(8 * amount), vertical(0)],
            },
            stageRange,
          );
          if (!mobile) {
            bind(
              select(stage, ".home-process-node > i"),
              {
                transform: ["scale(0.8)", "scale(1)", "scale(1)", "scale(0.94)"],
                opacity: [0.6, 1, 1, 0.5],
              },
              [stageRange.start, stageRange.end, workflow.outgoing.start, workflow.outgoing.end],
            );
          }
        });
      }
    }

    const contact = chapters.get("home-contact");
    if (contact) {
      // Lime foreground text stays fully opaque; only background shapes fade.
      selectAll(contact.element, ".home-contact-title > span").forEach((line, index) => {
        bindRange(
          line,
          { transform: [vertical((16 - index * 4) * amount), vertical(0)] },
          contact.incoming,
        );
      });
      bind(
        select(contact.element, ".home-contact-mark"),
        {
          transform: mobile
            ? [vertical(5), vertical(0), vertical(0), vertical(-4)]
            : [
                `translateY(${16 * amount}px) rotate(${-12 * amount}deg)`,
                "translateY(0px) rotate(0deg)",
                "translateY(0px) rotate(0deg)",
                `translateY(${-14 * amount}px) rotate(0deg)`,
              ],
        },
        scenePositions(contact),
      );
      const signoff = select(contact.element, ".home-contact-signoff");
      if (signoff)
        bindRange(
          signoff,
          { transform: [vertical(8 * amount), vertical(0)] },
          entrance(measure(signoff)),
        );
    }

    if (footer) {
      const geometry = footerGeometry ?? measure(footer);
      const topGroups = selectAll(footer, ":scope > div:first-child > *");
      const bottom = select(footer, ":scope > div:last-child");
      topGroups.forEach((group, index) => {
        bindRange(
          group,
          { transform: [vertical(-(12 + index * 2) * amount), vertical(0)] },
          range(geometry.top - viewport * 0.9 + index * 16, maximum),
        );
      });
      if (bottom)
        bindRange(
          bottom,
          { transform: [vertical(-8 * amount), vertical(0)] },
          range(measure(bottom).top - viewport * 0.95, maximum),
        );
    }

    // Observe layout owners, never animated art or text. Comparing sizes ignores
    // initial notifications and transform/sticky position changes, preventing loops.
    const layoutOwners: Element[] = [
      root,
      document.body,
      ...Array.from(chapters.values(), (chapter) => chapter.element),
      ...scenes,
      ...Array.from(
        root.querySelectorAll("li[data-service], article.home-project, .home-process-track"),
      ),
    ];
    if (header) layoutOwners.push(header);
    if (footer) layoutOwners.push(footer);
    for (const element of observed.keys()) {
      if (!layoutOwners.includes(element)) {
        resizeObserver?.unobserve(element);
        observed.delete(element);
      }
    }
    layoutOwners.forEach((element) => {
      if (!observed.has(element)) {
        observed.set(element, undefined);
        resizeObserver?.observe(element);
      }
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
  finePointer.addEventListener("change", schedule);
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
    finePointer.removeEventListener("change", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("pageshow", schedule);
    document.fonts?.removeEventListener("loadingdone", schedule);
    restore();
    styles.clear();
    attributes.clear();
  };
}
