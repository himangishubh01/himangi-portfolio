"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { graphEdges, graphNodes } from "@/config/graph";
import type { GraphNode } from "@/config/graph";
import { cn } from "@/lib/utils";
import { ProfilePhoto } from "../ui/ProfilePhoto";

const SIDE_CLASS: Record<GraphNode["side"], string> = {
  right: "left-full ml-2.5 top-1/2 -translate-y-1/2 text-left",
  left: "right-full mr-2.5 top-1/2 -translate-y-1/2 text-right",
  top: "bottom-full mb-2 left-1/2 -translate-x-1/2 text-center",
  bottom: "top-full mt-2 left-1/2 -translate-x-1/2 text-center",
};

const indexById = new Map(graphNodes.map((n, i) => [n.id, i]));

/**
 * The intro's centrepiece: a small knowledge graph with the portrait as its root.
 * On load the nodes spread out from the centre once, then drift gently. Hover, focus
 * or tap a node to highlight what it connects to and name the relationships.
 */
export function IntroGraph() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const nodeEls = useRef<Array<HTMLDivElement | null>>([]);
  const lineEls = useRef<Array<SVGLineElement | null>>([]);
  const edgeLabelEls = useRef<Array<HTMLSpanElement | null>>([]);

  const neighbours = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const e of graphEdges) {
      if (!map.has(e.from)) map.set(e.from, new Set());
      if (!map.has(e.to)) map.set(e.to, new Set());
      map.get(e.from)!.add(e.to);
      map.get(e.to)!.add(e.from);
    }
    return map;
  }, []);

  /* Spread-out + drift animation. Positions are written straight to the DOM (no re-renders). */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startedAt = performance.now();
    const pos = graphNodes.map((n) => ({ x: n.x, y: n.y }));
    let raf = 0;

    const draw = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - startedAt) / 1500);
      const ease = 1 - Math.pow(1 - t, 3);
      const time = now / 1000;

      graphNodes.forEach((node, i) => {
        const drift = reduce || node.id === "me" ? 0 : 0.8;
        const x = 50 + (node.x - 50) * ease + Math.sin(time * 0.6 + i * 1.7) * drift * ease;
        const y = 50 + (node.y - 50) * ease + Math.cos(time * 0.5 + i * 2.3) * drift * ease;
        pos[i] = { x, y };
        const el = nodeEls.current[i];
        if (el) {
          el.style.left = `${x}%`;
          el.style.top = `${y}%`;
          el.style.opacity = node.id === "me" ? "1" : String(ease);
        }
      });

      graphEdges.forEach((edge, k) => {
        const a = pos[indexById.get(edge.from)!];
        const b = pos[indexById.get(edge.to)!];
        const line = lineEls.current[k];
        if (line) {
          line.setAttribute("x1", String(a.x));
          line.setAttribute("y1", String(a.y));
          line.setAttribute("x2", String(b.x));
          line.setAttribute("y2", String(b.y));
        }
        const label = edgeLabelEls.current[k];
        if (label) {
          label.style.left = `${(a.x + b.x) / 2}%`;
          label.style.top = `${(a.y + b.y) / 2}%`;
        }
      });

      if (!reduce || t < 1) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const isDimmed = (id: string) => activeId !== null && id !== activeId && !neighbours.get(activeId)?.has(id);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem] lg:max-w-none" onMouseLeave={() => setActiveId(null)}>
      {/* Faint rings: the "ego network" around the root */}
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {[20, 34, 48].map((r) => (
          <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="rgb(var(--line) / 0.12)" strokeWidth="0.25" />
        ))}
      </svg>

      {/* Relationships */}
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        {graphEdges.map((edge, k) => {
          const a = graphNodes[indexById.get(edge.from)!];
          const b = graphNodes[indexById.get(edge.to)!];
          const highlighted = activeId !== null && (edge.from === activeId || edge.to === activeId);
          const dimmed = activeId !== null && !highlighted;
          return (
            <line
              key={`${edge.from}-${edge.to}`}
              ref={(el) => {
                lineEls.current[k] = el;
              }}
              vectorEffect="non-scaling-stroke"
              strokeWidth={highlighted ? 1.5 : 1}
              className={cn(!(a.essential && b.essential) && "hidden sm:block")}
              style={{
                stroke: highlighted ? "rgb(var(--accent) / 0.95)" : "rgb(var(--line) / 0.38)",
                opacity: dimmed ? 0.25 : 1,
                transition: "stroke .25s, opacity .25s",
              }}
            />
          );
        })}
      </svg>

      {/* Relationship names — only for the hovered node's edges */}
      {graphEdges.map((edge, k) => {
        const show = activeId !== null && (edge.from === activeId || edge.to === activeId);
        return (
          <span
            key={`l-${edge.from}-${edge.to}`}
            ref={(el) => {
              edgeLabelEls.current[k] = el;
            }}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded bg-bg px-1.5 py-0.5 text-[11px] text-accent transition-opacity duration-200",
              show ? "opacity-100" : "opacity-0",
            )}
            style={{ left: "50%", top: "50%" }}
          >
            {edge.label}
          </span>
        );
      })}

      {/* Nodes */}
      {graphNodes.map((node, i) => {
        const isMe = node.id === "me";
        return (
          <div
            key={node.id}
            ref={(el) => {
              nodeEls.current[i] = el;
            }}
            className={cn(
              "absolute z-20 -translate-x-1/2 -translate-y-1/2",
              !node.essential && "hidden sm:block",
              isMe && "z-30",
            )}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            {isMe ? (
              <div
                className="relative h-[clamp(6rem,26vw,11rem)] w-[clamp(6rem,26vw,11rem)] overflow-hidden rounded-full border border-accent/60 ring-[6px] ring-bg"
                onMouseEnter={() => setActiveId("me")}
              >
                <ProfilePhoto />
              </div>
            ) : (
              <button
                type="button"
                className={cn(
                  "group relative block rounded-full transition-opacity duration-200",
                  isDimmed(node.id) ? "opacity-30" : "opacity-100",
                )}
                aria-label={`${node.label}. Connected to ${Array.from(neighbours.get(node.id) ?? [])
                  .map((id) => graphNodes[indexById.get(id)!].label)
                  .join(", ")}`}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onBlur={() => setActiveId(null)}
                onClick={() => setActiveId((cur) => (cur === node.id ? null : node.id))}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block rounded-full transition-transform duration-200 group-hover:scale-125",
                    node.kind === "tech" && "h-2 w-2 bg-muted",
                    (node.kind === "education" || node.kind === "experience") && "h-3 w-3 bg-accent ring-4 ring-accent/20",
                    node.kind === "project" && "h-3 w-3 bg-signal ring-4 ring-signal/20",
                  )}
                />
                <span
                  className={cn(
                    "absolute w-max max-w-[8.5rem] leading-tight",
                    SIDE_CLASS[node.side],
                    node.kind === "tech" ? "text-[12.5px] text-muted" : "text-[13.5px] font-medium text-fg",
                    activeId === node.id && "text-accent",
                  )}
                >
                  {node.label}
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
