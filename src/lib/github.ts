/**
 * Server-side GitHub integration.
 *
 * - Talks to the public GitHub REST API from the SERVER only. The optional
 *   `GITHUB_TOKEN` is read from `process.env` and never reaches the browser.
 * - Every request uses Next.js' Data Cache with a time-based revalidation
 *   (see `githubConfig.revalidateSeconds`) AND the `github` cache tag, so the
 *   webhook endpoint can refresh everything instantly via `revalidateTag("github")`.
 * - Only successful (HTTP 200) responses are cached by Next.js, so a rate-limit
 *   or network error is never "stuck" in the cache.
 */
import { cache } from "react";
import { githubConfig } from "@/config/github";
import { featuredProjects, profile } from "@/config/profile";
import type {
  GitHubActivitySummary,
  GitHubData,
  GitHubErrorCode,
  GitHubLanguageStat,
  GitHubProfile,
  GitHubRepo,
} from "@/types";

export const GITHUB_CACHE_TAG = "github";
const API_BASE = "https://api.github.com";
const ACTIVITY_WINDOW_DAYS = 30;

/* ───────────── Raw API shapes (only the fields we use) ───────────── */

interface RawRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  private?: boolean;
  pushed_at: string | null;
  updated_at: string;
}

interface RawUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
}

interface RawEvent {
  type: string;
  created_at: string;
}

/* ───────────── Errors & fetch helper ───────────── */

class GitHubError extends Error {
  constructor(
    public readonly code: GitHubErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "GitHubError";
  }
}

export function getGitHubUsername(): string {
  return (process.env.GITHUB_USERNAME?.trim() || profile.github.username).trim();
}

async function githubFetch<T>(path: string, useToken = true): Promise<T> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "himangi-portfolio",
  };
  if (token && useToken) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers,
      next: { revalidate: githubConfig.revalidateSeconds, tags: [GITHUB_CACHE_TAG] },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new GitHubError("network", `Could not reach GitHub: ${String(error)}`);
  }

  if (res.ok) return (await res.json()) as T;

  // An invalid/expired token should not break the site: retry once without it
  // (public data is still available, just with the lower anonymous rate limit).
  if (res.status === 401 && token && useToken) {
    console.warn("[github] GITHUB_TOKEN was rejected (401). Retrying without authentication.");
    return githubFetch<T>(path, false);
  }

  if (res.status === 404) throw new GitHubError("not_found", `GitHub user not found (${path}).`);

  const remaining = res.headers.get("x-ratelimit-remaining");
  if (res.status === 429 || (res.status === 403 && (remaining === "0" || res.headers.has("retry-after")))) {
    throw new GitHubError("rate_limited", "GitHub API rate limit reached.");
  }

  throw new GitHubError("unknown", `GitHub API responded with ${res.status}.`);
}

/* ───────────── Normalisation helpers ───────────── */

const normaliseUrl = (url: string) => url.trim().toLowerCase().replace(/\.git$/, "").replace(/\/+$/, "");

function resolveCategory(raw: RawRepo): string {
  const override = githubConfig.repoOverrides[raw.name.toLowerCase()]?.category;
  if (override) return override;

  const topics = (raw.topics ?? []).map((t) => t.toLowerCase());
  const haystack = `${raw.name} ${raw.description ?? ""}`.toLowerCase();

  for (const rule of githubConfig.categoryRules) {
    if (rule.topics?.some((t) => topics.includes(t))) return rule.category;
  }
  for (const rule of githubConfig.categoryRules) {
    if (raw.language && rule.languages?.includes(raw.language)) return rule.category;
  }
  for (const rule of githubConfig.categoryRules) {
    if (rule.keywords?.some((k) => haystack.includes(k))) return rule.category;
  }
  return githubConfig.fallbackCategory;
}

function normaliseRepos(rawRepos: RawRepo[], username: string): GitHubRepo[] {
  const excluded = new Set(githubConfig.excludeRepos.map((n) => n.toLowerCase()));
  const featuredRepoUrls = new Set(
    githubConfig.hideFeaturedFromImported
      ? featuredProjects.flatMap((p) => (p.repoUrl ? [normaliseUrl(p.repoUrl)] : []))
      : [],
  );

  const seenIds = new Set<number>();
  const seenNames = new Set<string>();
  const result: GitHubRepo[] = [];

  for (const raw of rawRepos) {
    const lowerName = raw.name.toLowerCase();

    if (raw.private) continue; // belt and braces: public repos only
    if (!githubConfig.includeForks && raw.fork) continue;
    if (!githubConfig.includeArchived && raw.archived) continue;
    if (excluded.has(lowerName)) continue;
    if (githubConfig.hideProfileReadmeRepo && lowerName === username.toLowerCase()) continue;
    if (featuredRepoUrls.has(normaliseUrl(raw.html_url))) continue;

    // De-duplicate (pagination overlap can repeat items while repos are being pushed)
    if (seenIds.has(raw.id) || seenNames.has(lowerName)) continue;
    seenIds.add(raw.id);
    seenNames.add(lowerName);

    const override = githubConfig.repoOverrides[lowerName];
    result.push({
      id: raw.id,
      name: raw.name,
      description: override?.description ?? raw.description,
      url: raw.html_url,
      homepage: raw.homepage?.trim() ? raw.homepage.trim() : null,
      language: raw.language,
      topics: raw.topics ?? [],
      stars: raw.stargazers_count,
      forks: raw.forks_count,
      updatedAt: raw.pushed_at ?? raw.updated_at,
      category: resolveCategory(raw),
    });
  }

  // Most recently updated first
  return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

function computeLanguages(repos: GitHubRepo[]): GitHubLanguageStat[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count, percent: total ? Math.round((count / total) * 100) : 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 6);
}

function summariseActivity(events: RawEvent[]): GitHubActivitySummary {
  const cutoff = Date.now() - ACTIVITY_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const recent = events.filter((e) => new Date(e.created_at).getTime() >= cutoff);
  return {
    windowDays: ACTIVITY_WINDOW_DAYS,
    pushEvents: recent.filter((e) => e.type === "PushEvent").length,
    totalEvents: recent.length,
  };
}

/* ───────────── Public API ───────────── */

async function fetchAllRepos(username: string): Promise<RawRepo[]> {
  const all: RawRepo[] = [];
  for (let page = 1; page <= githubConfig.maxPages; page++) {
    const batch = await githubFetch<RawRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&per_page=100&page=${page}`,
    );
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

const errorCodeOf = (reason: unknown): GitHubErrorCode =>
  reason instanceof GitHubError ? reason.code : "unknown";

/**
 * Returns everything the Projects and GitHub sections need. Never throws:
 * failures are reported through `error` so the UI can show a friendly state.
 * Wrapped in React `cache` so both sections share one fetch per render.
 */
export const getGitHubData = cache(async (): Promise<GitHubData> => {
  const username = getGitHubUsername();
  const base: GitHubData = {
    username,
    profile: null,
    repos: [],
    languages: [],
    activity: null,
    error: null,
    fetchedAt: new Date().toISOString(),
  };

  if (!username) return { ...base, error: "not_configured" };

  const [reposResult, userResult, eventsResult] = await Promise.allSettled([
    fetchAllRepos(username),
    githubFetch<RawUser>(`/users/${encodeURIComponent(username)}`),
    githubFetch<RawEvent[]>(`/users/${encodeURIComponent(username)}/events/public?per_page=100`),
  ]);

  if (reposResult.status === "rejected") {
    console.error("[github] Failed to load repositories:", reposResult.reason);
    return { ...base, error: errorCodeOf(reposResult.reason) };
  }

  const repos = normaliseRepos(reposResult.value, username);

  let ghProfile: GitHubProfile | null = null;
  if (userResult.status === "fulfilled") {
    const u = userResult.value;
    ghProfile = {
      login: u.login,
      name: u.name,
      avatarUrl: u.avatar_url,
      profileUrl: u.html_url,
      publicRepos: u.public_repos,
      followers: u.followers,
    };
  }

  return {
    ...base,
    profile: ghProfile,
    repos,
    languages: computeLanguages(repos),
    activity: eventsResult.status === "fulfilled" ? summariseActivity(eventsResult.value) : null,
  };
});
