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

    observeChapters();
    window.addEventListener("resize", observeChapters);

    return () => {
      chapterObserver?.disconnect();
      window.removeEventListener("resize", observeChapters);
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
