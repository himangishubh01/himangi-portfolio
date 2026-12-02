import { BarChart3, Code2, Cpu, Network, ShieldCheck, Sparkles, Workflow } from "lucide-react";

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  "Generative AI": Sparkles,
  "Knowledge Graphs": Network,
  "Data Science": BarChart3,
  Cybersecurity: ShieldCheck,
  Automation: Workflow,
  "Embedded & IoT": Cpu,
};

/** Small deterministic random generator so every project gets its own (stable) pattern. */
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ProjectCoverProps {
  /** Any stable string (the project name). The same string always draws the same pattern. */
  seed: string;
  category: string;
  /** Small label in the top-right corner, e.g. "Featured" or the language. */
  badge?: string;
}

/**
 * Card header artwork: a small constellation of connected nodes, echoing the
 * knowledge graph on the home screen. Generated from the project name, so it is
 * unique per project and needs no image files.
 */
export function ProjectCover({ seed, category, badge }: ProjectCoverProps) {
  const rand = seeded(seed);
  const count = 10;
  const points = Array.from({ length: count }, (_, i) => ({
    x: Math.round((24 + (i / (count - 1)) * 432 + (rand() - 0.5) * 30) * 10) / 10,
    y: Math.round((14 + rand() * 52) * 10) / 10,
    delay: Math.round(rand() * 40) / 10,
  }));
  const links = points.flatMap((p, i) => {
    const out: Array<[typeof p, typeof p]> = [];
    if (points[i + 1]) out.push([p, points[i + 1]]);
    if (points[i + 2] && rand() > 0.55) out.push([p, points[i + 2]]);
    return out;
  });
  const Icon = CATEGORY_ICONS[category] ?? Code2;

  return (
    <div className="relative h-20 overflow-hidden border-b border-line/20 bg-gradient-to-br from-accent/15 via-transparent to-signal/10">
      <svg viewBox="0 0 480 80" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {links.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgb(var(--accent))" strokeOpacity="0.35" strokeWidth="1" />
        ))}
        {points.map((p, i) => (
          <circle
            key={i}
            className="cover-node"
            cx={p.x}
            cy={p.y}
            r="2.6"
            fill="rgb(var(--accent))"
            style={{ animationDelay: `${p.delay}s` }}
          />
        ))}
      </svg>

      <span className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-accent/40 bg-bg/80 text-accent backdrop-blur-sm">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      {badge && (
        <span className="absolute right-3 top-3 rounded-full border border-line/30 bg-bg/80 px-2.5 py-0.5 text-xs text-muted backdrop-blur-sm">
          {badge}
        </span>
      )}
    </div>
  );
}
