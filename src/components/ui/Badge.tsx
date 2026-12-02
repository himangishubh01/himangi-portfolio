import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  tone?: "default" | "accent";
  className?: string;
}

/** Small outlined tag, used for technologies and categories. */
export function Badge({ children, tone = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-1 text-xs leading-none",
        tone === "accent" ? "border-accent/40 text-accent" : "border-line/30 text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
