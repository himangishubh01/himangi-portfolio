import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IconActionProps {
  href: string;
  /** Spoken by screen readers and shown as a tooltip on hover / keyboard focus. */
  label: string;
  children: ReactNode;
  /** Filled in the accent colour. Use for the single main action. */
  primary?: boolean;
  /** Opens in a new tab. */
  external?: boolean;
  /** Saves the file under this name instead of opening it. */
  download?: string;
}

/**
 * App-icon style action: a rounded square tile with one icon and no visible text.
 * The label lives in `aria-label` and a tooltip, so it stays accessible.
 */
export function IconAction({ href, label, children, primary, external, download }: IconActionProps) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...(download ? { download } : {})}
      className={cn(
        "group relative inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-2xl border transition duration-200 sm:h-14 sm:w-14",
        "hover:-translate-y-0.5 focus-visible:-translate-y-0.5",
        primary
          ? "border-transparent bg-accent text-bg shadow-[0_8px_24px_-8px_rgb(var(--accent)/0.7)] hover:brightness-110"
          : "border-line/30 bg-surface/70 text-fg hover:border-accent hover:text-accent",
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line/30 bg-elevated px-2.5 py-1 text-xs text-fg opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </a>
  );
}
