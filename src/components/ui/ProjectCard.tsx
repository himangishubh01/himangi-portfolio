"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { Badge } from "./Badge";
import { ProjectCover } from "./ProjectCover";

interface ProjectCardProps {
  title: string;
  category: string;
  description: string;
  tags: string[];
  /** Where the whole card links to. `null` shows `unlinkedNote` instead. */
  href: string | null;
  /** e.g. "View on GitHub" */
  actionLabel: string;
  unlinkedNote?: string;
  badge?: string;
  /** Small facts under the description: language, stars, date… */
  meta?: ReactNode;
  /** Position in the grid. Used to stagger the entrance animation. */
  index?: number;
}

const MAX_TAGS = 4;
const TILT_DEGREES = 6;

/**
 * Project card. Hover effects (mouse only, skipped for reduced motion):
 * a light that follows the cursor, a slight 3D tilt, and a border that sweeps around.
 */
export function ProjectCard({
  title,
  category,
  description,
  tags,
  href,
  actionLabel,
  unlinkedNote = "Repository link coming soon",
  badge,
  meta,
  index = 0,
}: ProjectCardProps) {
  // Checked once per hover instead of on every mouse movement.
  const tiltEnabled = useRef(false);
  const onEnter = () => {
    tiltEnabled.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const px = (event.clientX - box.left) / box.width;
    const py = (event.clientY - box.top) / box.height;
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    if (!tiltEnabled.current) return;
    el.style.setProperty("--ry", `${((px - 0.5) * 2 * TILT_DEGREES).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-(py - 0.5) * 2 * TILT_DEGREES).toFixed(2)}deg`);
  };
  const onLeave = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };

  const titleNode = href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${title} (opens in a new tab)`}
      // The link covers the whole card, so its keyboard focus ring is drawn around the card edge.
      className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
    >
      {title}
    </a>
  ) : (
    title
  );

  return (
    <div className="card-in h-full" style={{ ["--i" as string]: index }}>
      <article
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="project-card group relative flex h-full flex-col overflow-hidden rounded-xl border border-line/25 bg-surface/60 focus-within:border-accent"
      >
        <span aria-hidden="true" className="project-card__spot pointer-events-none absolute inset-0" />
        <ProjectCover seed={title} category={category} badge={badge} />

        <div className="relative flex flex-1 flex-col p-5">
          <p className="text-sm text-accent">{category}</p>
          <h3 className="mt-1 break-words font-display text-xl font-semibold leading-snug">{titleNode}</h3>
          {/* Sits above the card-wide link so the text can be selected and copied. */}
          <p className="relative z-20 mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{description}</p>

          {tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
              {tags.slice(0, MAX_TAGS).map((tag) => (
                <li key={tag}>
                  <Badge>{tag}</Badge>
                </li>
              ))}
              {tags.length > MAX_TAGS && (
                <li className="self-center text-xs text-muted">+{tags.length - MAX_TAGS} more</li>
              )}
            </ul>
          )}

          <div className="mt-auto pt-5">
            {meta && <div className="relative z-20 mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">{meta}</div>}
            <div className="border-t border-line/20 pt-3 text-sm">
              {href ? (
                <span className="inline-flex items-center gap-1.5 text-fg transition-colors group-hover:text-accent">
                  {actionLabel}
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              ) : (
                <span className="text-muted">{unlinkedNote}</span>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}