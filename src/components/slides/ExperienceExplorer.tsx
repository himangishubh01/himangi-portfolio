"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { ExperienceItem } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/Badge";
import { CompanyLogo } from "../ui/CompanyLogo";

/** Role timeline on the left; details of the selected role on the right. */
export function ExperienceExplorer({ jobs }: { jobs: ExperienceItem[] }) {
  const [selectedId, setSelectedId] = useState(jobs[0]?.id);
  const job = jobs.find((j) => j.id === selectedId) ?? jobs[0];
  if (!job) return null;

  return (
    <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
      <ol className="relative h-fit space-y-1 self-start border-l border-line/30" aria-label="Roles">
        {jobs.map((item) => {
          const selected = item.id === job.id;
          return (
            <li key={item.id} className="relative">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -left-[7px] top-5 h-3.5 w-3.5 rounded-full border-2 transition-colors",
                  item.status === "ongoing" ? "border-signal" : "border-accent",
                  selected ? (item.status === "ongoing" ? "bg-signal" : "bg-accent") : "bg-bg",
                )}
              />
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-current={selected ? "true" : undefined}
                className={cn(
                  "block w-full py-3 pl-7 pr-2 text-left transition-colors",
                  selected ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                <CompanyLogo company={item.company} logo={item.logo} className="mb-2.5 h-9 w-24" />
                <span className="block font-display text-lg font-medium leading-snug">{item.company}</span>
                <span className="mt-0.5 block text-sm">{item.role}</span>
                <span className="mt-0.5 block text-sm opacity-80">
                  {item.period}
                  {item.status === "ongoing" && <span className="ml-2 text-signal">Ongoing</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.article
            key={job.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <CompanyLogo company={job.company} logo={job.logo} className="mb-5 h-14 w-40 sm:h-16 sm:w-48" />
            <h3 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{job.role}</h3>
            <p className="mt-2 text-lg text-accent">{job.company}</p>
            <p className="mt-1 text-sm text-muted">
              {job.period}, {job.location}
              {job.statusNote ? `. ${job.statusNote}` : ""}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed">{job.summary}</p>

            <h4 className="mt-7 text-sm font-semibold">What I worked on</h4>
            <ul className="mt-2 max-w-3xl divide-y divide-line/15">
              {job.responsibilities.map((item) => (
                <li key={item} className="py-2 text-sm leading-relaxed text-muted sm:text-base">
                  {item}
                </li>
              ))}
            </ul>

            {job.project && (
              <p className="mt-5 text-sm text-muted">
                <span className="font-medium text-fg">Project:</span> {job.project}
              </p>
            )}

            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
              {job.technologies.map((tech) => (
                <li key={tech}>
                  <Badge>{tech}</Badge>
                </li>
              ))}
            </ul>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
