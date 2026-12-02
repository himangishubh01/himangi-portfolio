import { cn } from "@/lib/utils";

interface SlideTitleProps {
  id?: string;
  title: string;
  children?: React.ReactNode;
  className?: string;
}

/** Chapter heading: a condensed headline and one short plain sentence under it. */
export function SlideTitle({ id, title, children, className }: SlideTitleProps) {
  return (
    <header className={cn("max-w-2xl", className)}>
      <h2 id={id} className="font-display text-5xl font-semibold leading-none tracking-tight sm:text-6xl lg:text-7xl">
        {title}
      </h2>
      {children && <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{children}</p>}
    </header>
  );
}
