import type { ReactNode } from "react";

interface ChapterHeadingProps {
  index: string;
  eyebrow: string;
  children?: ReactNode;
}

export function ChapterHeading({ index, eyebrow, children }: ChapterHeadingProps) {
  return (
    <div className="home-chapter-heading">
      <p className="home-eyebrow">
        <span className="home-section-number" aria-hidden="true">
          {index}
        </span>
        <span className="home-label-rule" aria-hidden="true" />
        {eyebrow}
      </p>
      {children}
    </div>
  );
}
