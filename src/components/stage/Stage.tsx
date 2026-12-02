"use client";

import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/config/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "../ui/ThemeToggle";

export interface StageSlide {
  /** Used as the URL hash (#experience) and for in-page links. */
  id: string;
  label: string;
  node: React.ReactNode;
}

/** After a chapter change, ignore further input for this long (ms). */
const COOLDOWN = 900;
/** Wheel distance needed to change chapter — filters out tiny trackpad nudges. */
const WHEEL_THRESHOLD = 24;
/** After the content inside a chapter scrolls, wait before a chapter change can trigger (ms). */
const NATIVE_GRACE = 350;

/**
 * Full-screen chapter navigation.
 *
 * Input: mouse wheel / trackpad, arrow + page keys, swipe, the side rail, the top menu,
 * and any in-page link like <a href="#contact">. If a chapter's content is taller than
 * the screen it scrolls inside first; only at its edge does the next chapter open.
 */
export function Stage({ slides }: { slides: StageSlide[] }) {
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const activeRef = useRef(0);
  const menuOpenRef = useRef(false);
  const lockUntil = useRef(0);
  const nativeAt = useRef(0);
  const lastWheelAt = useRef(0);
  const wheelAcc = useRef(0);
  const needQuiet = useRef(false);
  const scrollers = useRef<Array<HTMLDivElement | null>>([]);
  const sections = useRef<Array<HTMLElement | null>>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  menuOpenRef.current = menuOpen;

  const goTo = useCallback(
    (index: number, viaWheel = false) => {
      const next = Math.max(0, Math.min(slides.length - 1, index));
      if (next === activeRef.current) return;
      activeRef.current = next;
      lockUntil.current = performance.now() + COOLDOWN;
      needQuiet.current = viaWheel;
      setActive(next);
      setMenuOpen(false);
      try {
        history.replaceState(null, "", next === 0 ? `${location.pathname}${location.search}` : `#${slides[next].id}`);
      } catch {
        /* history unavailable — navigation still works */
      }
      window.setTimeout(() => {
        const scroller = scrollers.current[next];
        if (scroller) scroller.scrollTop = 0;
        sections.current[next]?.focus({ preventScroll: true });
      }, 60);
    },
    [slides],
  );

  // Event handlers always call the latest goTo without re-subscribing.
  const goRef = useRef(goTo);
  goRef.current = goTo;

  /* Open the chapter named in the URL hash (and follow later hash changes). */
  // Opening a link like /#experience makes the browser scroll this (overflow-hidden)
  // container to the target, which would shift every chapter up. Keep it pinned at 0.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pin = () => {
      if (root.scrollTop !== 0) root.scrollTop = 0;
      if (root.scrollLeft !== 0) root.scrollLeft = 0;
    };
    pin();
    root.addEventListener("scroll", pin);
    return () => root.removeEventListener("scroll", pin);
  }, []);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const index = slides.findIndex((s) => s.id === id);
      if (index >= 0) {
        activeRef.current = index;
        setActive(index);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [slides]);

  /* Wheel / trackpad, touch, keyboard and in-page links. */
  useEffect(() => {
    const scrollerEdges = () => {
      const el = scrollers.current[activeRef.current];
      if (!el) return { el: null, canDown: false, canUp: false };
      return {
        el,
        canDown: el.scrollTop + el.clientHeight < el.scrollHeight - 2,
        canUp: el.scrollTop > 2,
      };
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || menuOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("textarea, [data-no-slide-nav]")) return;

      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (Math.abs(dy) < 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const now = performance.now();
      const gap = now - lastWheelAt.current;
      lastWheelAt.current = now;

      // Trackpad inertia keeps firing after a chapter change; wait for a real pause.
      if (needQuiet.current) {
        if (gap > 120) needQuiet.current = false;
        else return;
      }

      const { canDown, canUp } = scrollerEdges();
      if ((dy > 0 && canDown) || (dy < 0 && canUp)) {
        nativeAt.current = now; // the chapter's own content is scrolling
        wheelAcc.current = 0;
        return;
      }
      if (now - nativeAt.current < NATIVE_GRACE || now < lockUntil.current) return;

      if (gap > 200) wheelAcc.current = 0;
      wheelAcc.current += dy;
      if (Math.abs(wheelAcc.current) >= WHEEL_THRESHOLD) {
        const dir = wheelAcc.current > 0 ? 1 : -1;
        wheelAcc.current = 0;
        goRef.current(activeRef.current + dir, true);
      }
    };

    let touch: { x: number; y: number; t: number; atTop: boolean; atBottom: boolean } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || menuOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [data-no-slide-nav]")) return;
      const { canDown, canUp } = scrollerEdges();
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), atTop: !canUp, atBottom: !canDown };
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const start = touch;
      touch = null;
      const end = e.changedTouches[0];
      const dy = start.y - end.clientY;
      const dx = start.x - end.clientX;
      const now = performance.now();
      if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx) * 1.2 || now - start.t > 900 || now < lockUntil.current) return;
      const { canDown, canUp } = scrollerEdges();
      if (dy > 0 && start.atBottom && !canDown) goRef.current(activeRef.current + 1);
      else if (dy < 0 && start.atTop && !canUp) goRef.current(activeRef.current - 1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || menuOpenRef.current) return;
      const el = document.activeElement as HTMLElement | null;
      if (el?.matches("input, textarea, select, [contenteditable='true']")) return;

      let dir = 0;
      let big = false;
      switch (e.key) {
        case "ArrowDown":
          dir = 1;
          break;
        case "ArrowUp":
          dir = -1;
          break;
        case "PageDown":
          dir = 1;
          big = true;
          break;
        case "PageUp":
          dir = -1;
          big = true;
          break;
        case " ":
          if (el?.matches("button, a, summary")) return;
          dir = e.shiftKey ? -1 : 1;
          big = true;
          break;
        case "Home":
          e.preventDefault();
          goRef.current(0);
          return;
        case "End":
          e.preventDefault();
          goRef.current(slides.length - 1);
          return;
        default:
          return;
      }
      e.preventDefault();
      const { el: scroller, canDown, canUp } = scrollerEdges();
      if (scroller && ((dir > 0 && canDown) || (dir < 0 && canUp))) {
        scroller.scrollBy({ top: dir * (big ? scroller.clientHeight * 0.8 : 80), behavior: "smooth" });
        return;
      }
      if (performance.now() >= lockUntil.current) goRef.current(activeRef.current + dir);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      const id = decodeURIComponent((anchor.getAttribute("href") ?? "").slice(1));
      const index = slides.findIndex((s) => s.id === id);
      if (index < 0) return;
      e.preventDefault();
      goRef.current(index);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [slides]);

  /* Escape closes the phone menu. */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const navSlides = slides.slice(1);

  return (
    <div ref={rootRef} className="stage-root">
      {/* ── Top bar ── */}
      <header className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-bg via-bg/80 to-transparent">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-10 lg:pl-14 lg:pr-28">
          <a href="#home" className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
            {profile.name}
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navSlides.map((s) => {
              const isActive = slides[active]?.id === s.id;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "border-b pb-0.5 text-sm transition-colors",
                    isActive ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
                  )}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:text-fg lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="stage-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Phone menu ── */}
      <div id="stage-menu" hidden={!menuOpen} className="fixed inset-0 z-40 bg-bg pt-20 lg:hidden">
        <ul className="flex flex-col gap-1 px-6">
          {slides.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={i === active ? "true" : undefined}
                className={cn(
                  "block border-b border-line/20 py-3.5 font-display text-3xl font-semibold",
                  i === active ? "text-accent" : "text-fg",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Chapters ── */}
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            ref={(el) => {
              sections.current[i] = el;
            }}
            aria-label={s.label}
            aria-hidden={i !== active}
            inert={i !== active}
            tabIndex={-1}
            data-state={i === active ? "active" : i < active ? "before" : "after"}
            className="stage-slide focus:outline-none"
          >
            <div
              ref={(el) => {
                scrollers.current[i] = el;
              }}
              className="slide-scroller"
            >
              {s.node}
            </div>
          </section>
        ))}
      </div>

      {/* ── Side rail: a small graph of the chapters ── */}
      <nav aria-label="Chapters" className="fixed right-2.5 top-1/2 z-30 -translate-y-1/2 sm:right-6">
        <ol className="relative flex flex-col items-center gap-[22px]">
          <span aria-hidden="true" className="absolute bottom-2 left-1/2 top-2 w-px -translate-x-1/2 bg-line/25" />
          {slides.map((s, i) => (
            <li key={s.id} className="relative">
              <a
                href={`#${s.id}`}
                aria-label={s.label}
                aria-current={i === active ? "true" : undefined}
                className="group relative flex h-5 w-5 items-center justify-center"
              >
                <span
                  className={cn(
                    "block rounded-full transition-all duration-300",
                    i === active
                      ? "h-3 w-3 bg-accent ring-4 ring-accent/20"
                      : "h-1.5 w-1.5 bg-muted/60 group-hover:bg-fg",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute right-7 whitespace-nowrap rounded bg-bg/80 px-1.5 py-0.5 text-xs transition-opacity",
                    "text-fg opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                  )}
                >
                  {s.label}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
