"use client";

import { AlertTriangle, Loader2, RefreshCw, Star, GitFork } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import type { GitHubErrorCode, GitHubRepo } from "@/types";
import { cn, formatDate } from "@/lib/utils";
import { buttonStyles } from "../ui/button-styles";
import { ProjectCard } from "../ui/ProjectCard";

const PAGE_SIZE = 6;

const ERROR_COPY: Record<GitHubErrorCode, string> = {
  rate_limited:
    "GitHub's API limit was reached, so repositories can't load right now. They'll come back automatically within a few minutes.",
  not_found: "That GitHub username wasn't found. Check GITHUB_USERNAME or profile.ts.",
  network: "GitHub couldn't be reached. Try again in a moment.",
  not_configured: "No GitHub username is set. Add one in profile.ts or GITHUB_USERNAME.",
  unknown: "Repositories couldn't be loaded from GitHub. Try again in a moment.",
};

interface RepoExplorerProps {
  repos: GitHubRepo[];
  error: GitHubErrorCode | null;
  profileUrl: string;
}

/** Automatically imported repositories: filter by category/language, newest first. */
export function RepoExplorer({ repos, error, profileUrl }: RepoExplorerProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [language, setLanguage] = useState("All");
  const [category, setCategory] = useState("All");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const languages = useMemo(
    () => ["All", ...Array.from(new Set(repos.flatMap((r) => (r.language ? [r.language] : [])))).sort()],
    [repos],
  );
  const categories = useMemo(() => ["All", ...Array.from(new Set(repos.map((r) => r.category))).sort()], [repos]);
  const filtered = useMemo(
    () =>
      repos.filter(
        (r) => (language === "All" || r.language === language) && (category === "All" || r.category === category),
      ),
    [repos, language, category],
  );

  const refresh = () => startRefresh(() => router.refresh());

  if (error) {
    return (
      <div role="alert" className="flex flex-col gap-4 border-l-2 border-signal py-1 pl-5 sm:flex-row sm:items-center">
        <AlertTriangle className="h-5 w-5 shrink-0 text-signal" aria-hidden="true" />
        <p className="flex-1 text-base text-muted">{ERROR_COPY[error]}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={refresh} disabled={isRefreshing} className={buttonStyles("secondary", "sm")}>
            {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            {isRefreshing ? "Retrying" : "Try again"}
          </button>
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={buttonStyles("ghost", "sm")}>
            Open GitHub profile
          </a>
        </div>
      </div>
    );
  }

  if (repos.length === 0) {
    return (
      <div className="max-w-xl border-l-2 border-line/30 py-1 pl-5">
        <p className="text-lg font-medium">No other public repositories yet</p>
        <p className="mt-2 text-muted">
          New public repositories show up here by themselves after they&apos;re pushed to GitHub. Nothing needs to be edited on this site.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        {categories.length > 2 && (
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => {
                  setCategory(c);
                  setVisible(PAGE_SIZE);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  category === c
                    ? "border-accent bg-accent/15 text-fg"
                    : "border-line/30 text-muted hover:border-accent/60 hover:text-fg",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <SelectField label="Language" value={language} options={languages} onChange={(v) => { setLanguage(v); setVisible(PAGE_SIZE); }} />
        <p className="pb-2 text-sm text-muted" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "repository" : "repositories"}, most recently updated first
        </p>
        <button type="button" onClick={refresh} disabled={isRefreshing} className={`${buttonStyles("ghost", "sm")} ml-auto`}>
          {isRefreshing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          {isRefreshing ? "Syncing" : "Sync now"}
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 text-muted">
          No repositories match these filters.{" "}
          <button type="button" className="text-accent underline" onClick={() => { setLanguage("All"); setCategory("All"); }}>
            Clear filters
          </button>
        </p>
      ) : (
        <ul className={cn("mt-6 grid gap-5 sm:grid-cols-2", filtered.length > 4 && "lg:grid-cols-3")} aria-label="GitHub repositories">
          {filtered.slice(0, visible).map((repo, index) => (
            <li key={repo.id}>
              <ProjectCard
                index={index}
                title={repo.name}
                category={repo.category}
                description={repo.description ?? "No description yet."}
                tags={repo.topics}
                href={repo.url}
                actionLabel="View on GitHub"
                badge={repo.language ?? undefined}
                meta={
                  <>
                    <span className="inline-flex items-center gap-1" title="Stars">
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">Stars:</span>
                      {repo.stars}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Forks">
                      <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only">Forks:</span>
                      {repo.forks}
                    </span>
                    <span>Updated {formatDate(repo.updatedAt)}</span>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}

      {filtered.length > visible && (
        <button type="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} className={`${buttonStyles("secondary")} mt-6`}>
          Show more
        </button>
      )}
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  if (options.length <= 2) return null; // nothing useful to filter
  const id = `repo-filter-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 min-w-[10rem] rounded-md border border-line/30 bg-bg px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}