"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Dialog } from "radix-ui";
import { useRef, useState } from "react";

import { ProjectVisual } from "@/components/shared/project-visual";
import { Badge } from "@/components/ui/badge";
import type { ResolvedGalleryItem } from "@/features/portfolio/lib/case-study-content";
import { getDirection } from "@/i18n/config";
import { cn } from "@/lib/utils";

export interface ProjectGalleryLabels {
  placeholderLabel: string;
  openLabel: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
}

interface ProjectGalleryProps {
  items: readonly ResolvedGalleryItem[];
  labels: ProjectGalleryLabels;
}

const itemSpans = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-10",
  "lg:col-span-5",
  "lg:col-span-7",
] as const;

function getItemSpan(index: number): string {
  return itemSpans[index] ?? "lg:col-span-6";
}

export function ProjectGallery({ items, labels }: ProjectGalleryProps) {
  const locale = useLocale();
  const isRtl = getDirection(locale) === "rtl";
  const [activeId, setActiveId] = useState<string | null>(null);
  const lastTriggerIdRef = useRef<string | null>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());

  const activeItem = activeId ? items.find((item) => item.id === activeId) : undefined;
  const activeIndex = activeItem ? items.findIndex((item) => item.id === activeItem.id) : -1;

  function openItem(id: string) {
    lastTriggerIdRef.current = id;
    setActiveId(id);
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setActiveId(null);
    }
  }

  function step(delta: 1 | -1) {
    if (items.length === 0 || activeId === null) {
      return;
    }
    const currentIndex = items.findIndex((item) => item.id === activeId);
    if (currentIndex === -1) {
      return;
    }
    const nextItem = items[(currentIndex + delta + items.length) % items.length];
    if (nextItem) {
      setActiveId(nextItem.id);
    }
  }

  return (
    <>
      <ul className="mt-10 grid items-start gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        {items.map((item, index) => (
          <li key={item.id} className={cn("min-w-0", getItemSpan(index))}>
            <figure className="group flex h-full flex-col">
              <button
                type="button"
                ref={(node) => {
                  if (node) {
                    triggerRefs.current.set(item.id, node);
                  } else {
                    triggerRefs.current.delete(item.id);
                  }
                }}
                onClick={() => openItem(item.id)}
                aria-label={`${labels.openLabel}: ${item.title}`}
                className="relative block w-full overflow-hidden rounded-card border border-border bg-surface text-start shadow-card transition-[border-color,transform] duration-500 ease-editorial hover:-translate-y-1 hover:border-border-strong focus-visible:outline-offset-4"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  {item.image ? (
                    <Image
                      src={item.image.src}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label={item.alt}
                      className="h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                    >
                      <ProjectVisual variant={item.visual} accent={item.accent} />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
                    <span className="type-caption rounded-full border border-border/80 bg-background/85 px-2.5 py-1 text-muted">
                      {item.kindLabel}
                    </span>
                    {item.placeholder ? (
                      <span className="type-caption rounded-full border border-accent-secondary/35 bg-background/85 px-2.5 py-1 text-accent-secondary">
                        {labels.placeholderLabel}
                      </span>
                    ) : null}
                  </div>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute end-4 bottom-4 grid size-10 place-items-center rounded-full border border-border-strong bg-background/85 text-foreground transition-colors duration-300 group-focus-within:border-accent group-focus-within:bg-accent group-focus-within:text-background group-hover:border-accent group-hover:bg-accent group-hover:text-background"
                  >
                    <Maximize2 className="size-4" />
                  </span>
                </div>
              </button>

              <figcaption className="mt-4 flex flex-1 flex-col gap-1.5 px-1">
                <h3 className="type-h3 text-foreground transition-colors duration-300 ease-editorial group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="type-small text-muted">{item.caption}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <Dialog.Root open={Boolean(activeItem)} onOpenChange={handleOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay" />
          <Dialog.Content
            className="fixed inset-x-3 top-1/2 z-50 mx-auto max-h-[92dvh] w-auto max-w-5xl -translate-y-1/2 overflow-y-auto rounded-panel border border-border-strong bg-surface p-4 shadow-lift focus:outline-none sm:inset-x-6 sm:p-6"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const focusId = lastTriggerIdRef.current;
              if (focusId) {
                triggerRefs.current.get(focusId)?.focus();
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                step(isRtl ? -1 : 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                step(isRtl ? 1 : -1);
              }
            }}
          >
            {activeItem ? (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="type-caption text-muted/80">{activeItem.kindLabel}</span>
                      {activeItem.placeholder ? (
                        <Badge variant="secondary">{labels.placeholderLabel}</Badge>
                      ) : null}
                    </div>
                    <Dialog.Title className="type-h3 mt-3 text-foreground">
                      {activeItem.title}
                    </Dialog.Title>
                    <Dialog.Description className="type-small mt-2 text-muted">
                      {activeItem.caption}
                    </Dialog.Description>
                  </div>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={labels.closeLabel}
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-border-strong text-foreground transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <X aria-hidden="true" className="size-5" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-5 overflow-hidden rounded-card border border-border bg-background">
                  <div className="relative aspect-[16/10] w-full">
                    {activeItem.image ? (
                      <Image
                        src={activeItem.image.src}
                        alt={activeItem.alt}
                        fill
                        sizes="(min-width: 1024px) 64rem, 100vw"
                        className="object-contain"
                      />
                    ) : (
                      <div role="img" aria-label={activeItem.alt} className="h-full w-full">
                        <ProjectVisual variant={activeItem.visual} accent={activeItem.accent} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <span
                    dir="ltr"
                    className="type-caption text-muted/80 tabular-nums"
                    aria-hidden="true"
                  >
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label={labels.previousLabel}
                      className="grid size-11 place-items-center rounded-full border border-border-strong text-foreground transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <ChevronLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label={labels.nextLabel}
                      className="grid size-11 place-items-center rounded-full border border-border-strong text-foreground transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
