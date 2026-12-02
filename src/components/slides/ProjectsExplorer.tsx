"use client";

import { useState } from "react";
import type { FeaturedProject, GitHubErrorCode, GitHubRepo } from "@/types";
import { cn } from "@/lib/utils";
import { ProjectCard } from "../ui/ProjectCard";
import { SlideTitle } from "../ui/SlideTitle";
import { RepoExplorer } from "./RepoExplorer";

interface ProjectsExplorerProps {
  featured: FeaturedProject[];
  repos: GitHubRepo[];
  error: GitHubErrorCode | null;
  profileUrl: string;
}

type View = "featured" | "github";

export function ProjectsExplorer({ featured, repos, error, profileUrl }: ProjectsExplorerProps) {
  const [view, setView] = useState<View>(featured.length > 0 ? "featured" : "github");

  const tab = (value: View, label: string) => (
    <button
      type="button"
      onClick={() => setView(value)}
      aria-pressed={view === value}
      className={cn(
        "border-b-2 pb-2 text-base transition-colors",
        view === value ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
      )}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SlideTitle title="Projects" />
        <div className="flex gap-7" role="group" aria-label="Project source">
          {featured.length > 0 && tab("featured", "Featured")}
          {tab("github", error ? "On GitHub" : `On GitHub (${repos.length})`)}
        </div>
      </div>

      {/* `key` restarts the card entrance animation whenever the tab changes. */}
      {view === "featured" && featured.length > 0 && (
        <ul key="featured" className={cn("mt-8 grid gap-5 sm:grid-cols-2", featured.length > 4 && "lg:grid-cols-3")} aria-label="Featured projects">
          {featured.map((project, index) => (
            <li key={project.id}>
              <ProjectCard
                index={index}
                title={project.title}
                category={project.category}
                description={project.description}
                tags={project.technologies}
                href={project.liveUrl ?? project.repoUrl}
                actionLabel={project.liveUrl ? "View project" : "View on GitHub"}
                unlinkedNote="Repository link coming soon"
                badge="Featured"
              />
            </li>
          ))}
        </ul>
      )}

      {view === "github" && (
        <div key="github" className="mt-8">
          <RepoExplorer repos={repos} error={error} profileUrl={profileUrl} />
        </div>
      )}
    </div>
  );
}
