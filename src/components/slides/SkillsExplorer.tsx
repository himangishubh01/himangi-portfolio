"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Brain, Code2, Database, Sparkles, Workflow } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import type { SkillCategory, SkillIconName } from "@/types";
import { cn } from "@/lib/utils";

const ICONS: Record<SkillIconName, LucideIcon> = {
  code: Code2,
  brain: Brain,
  sparkles: Sparkles,
  chart: BarChart3,
  database: Database,
  workflow: Workflow,
};

/** Skills are plain lists on purpose — no fake percentage ratings. Edit them in profile.ts. */
export function SkillsExplorer({ categories }: { categories: SkillCategory[] }) {
  const [selectedId, setSelectedId] = useState(
    [...categories].sort((a, b) => b.skills.length - a.skills.length)[0]?.id,
  );
  const selected = categories.find((c) => c.id === selectedId) ?? categories[0];
  if (!selected) return null;

  return (
    <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16">
      <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-1" aria-label="Skill areas">
        {categories.map((category) => {
          const Icon = ICONS[category.icon];
          const isSelected = category.id === selected.id;
          return (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => setSelectedId(category.id)}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-center gap-3 border-l-2 py-3 pl-4 pr-2 text-left transition-colors",
                  isSelected ? "border-accent text-fg" : "border-line/25 text-muted hover:text-fg",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px] shrink-0", isSelected && "text-accent")} aria-hidden="true" />
                <span className="flex-1 text-base">{category.title}</span>
                <span className="text-sm opacity-70">{category.skills.length}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <h3 className="font-display text-3xl font-semibold sm:text-4xl">{selected.title}</h3>
            <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
              {selected.skills.map((skill) => (
                <li key={skill} className="border-b border-line/20 py-3 text-lg">
                  {skill}
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
