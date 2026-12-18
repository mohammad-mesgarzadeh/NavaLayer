"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { createHomeMotion } from "../home-motion";

export interface HomeChapter {
  id: string;
  label: string;
  index: string;
}

interface HomeExperienceProps {
  children: ReactNode;
  chapters: readonly HomeChapter[];
  navigationLabel: string;
}

/** Small progressive-enhancement island; all chapter content remains server rendered. */
export function HomeExperience({ children, chapters, navigationLabel }: HomeExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;

    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-home-chapter]"));
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-chapter-link]"));
    const visible = new Set<HTMLElement>();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const revealed = new WeakSet<HTMLElement>();

    const updateChapter = () => {
      const focusLine = window.innerHeight * 0.4;
      const current =
        sections.find((section) => {
          if (!visible.has(section)) return false;
          const rect = section.getBoundingClientRect();
          return rect.top <= focusLine && rect.bottom > focusLine;
        }) ?? Array.from(visible)[0];

      for (const link of links) {
        if (link.hash === `#${current?.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    };

    let chapterObserver: IntersectionObserver | undefined;
    const observeChapters = () => {
      chapterObserver?.disconnect();
      visible.clear();
      // Pixel margins avoid the width-relative semantics of percentage margins.
      // A narrow viewport band keeps the active chapter synchronized naturally.
      const height = window.innerHeight;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const section = entry.target as HTMLElement;
            if (entry.isIntersecting) visible.add(section);
            else visible.delete(section);
          }
          updateChapter();
        },
        { rootMargin: `${-height * 0.38}px 0px ${-height * 0.6}px 0px`, threshold: 0 },
      );
      chapterObserver = observer;
      sections.forEach((section) => observer.observe(section));
    };

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          revealObserver.unobserve(element);
          if (revealed.has(element)) continue;
          revealed.add(element);
          // No CSS hides content: no-JS, unsupported browsers, and interrupted
          // animations retain the complete page in its natural state.
          if (media.matches || typeof element.animate !== "function") continue;
          const delay = Math.min(Number(element.dataset.homeDelay) || 0, 160);
          const animation = element.animate(
            [
              { opacity: 0.45, transform: "translateY(18px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 650, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
        }
      },
      { threshold: 0.08 },
    );

    const stopMotion = () => {
      if (!media.matches) return;
      for (const animation of animations) animation.cancel();
      animations.clear();
    };

    observeChapters();
    window.addEventListener("resize", observeChapters);
    root.querySelectorAll<HTMLElement>("[data-home-reveal]").forEach((element) => {
      revealObserver.observe(element);
    });
    media.addEventListener("change", stopMotion);

    return () => {
      chapterObserver?.disconnect();
      revealObserver.disconnect();
      media.removeEventListener("change", stopMotion);
      window.removeEventListener("resize", observeChapters);
      for (const animation of animations) animation.cancel();
    };
  }, [chapters]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || chapters.length === 0) return;
    return createHomeMotion(root);
  }, [chapters]);

  return (
    <div ref={rootRef} className="home-experience" data-home-experience>
      <nav className="home-chapters" aria-label={navigationLabel}>
        <ol>
          {chapters.map((chapter) => (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                data-chapter-link
                aria-label={`${chapter.index} — ${chapter.label}`}
              >
                <span className="home-chapter-label">{chapter.label}</span>
                <span className="home-chapter-index" aria-hidden="true">
                  {chapter.index}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {children}
    </div>
  );
}
