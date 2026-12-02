/**
 * Shared types for the portfolio. Keep data shapes here so that
 * `src/config/profile.ts` stays easy to edit and fully type-checked.
 */

export type SkillIconName = "code" | "brain" | "sparkles" | "chart" | "database" | "workflow";

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  status: "ongoing" | "completed";
  /** Short label shown on the timeline, e.g. "Currently pursuing" */
  statusLabel: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  /** Optional path to a logo in /public, e.g. "/logos/siemens.svg". A monogram shows if it is missing. */
  logo?: string;
  role: string;
  period: string;
  location: string;
  status: "ongoing" | "completed";
  /** Optional extra line, e.g. "Scheduled to end 14 December 2026" */
  statusNote?: string;
  summary: string;
  responsibilities: string[];
  technologies: string[];
  /** Related featured project name, if any */
  project?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: SkillIconName;
  skills: string[];
}

export interface FeaturedProject {
  id: string;
  title: string;
  category: string;
  description: string;
  features?: string[];
  technologies: string[];
  /** Set to the real repository URL when available; `null` shows a placeholder. */
  repoUrl: string | null;
  /** Set to the real live demo URL when available; `null` hides the demo button. */
  liveUrl: string | null;
}

/* ───────────── GitHub integration ───────────── */

export type GitHubErrorCode = "not_configured" | "rate_limited" | "not_found" | "network" | "unknown";

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  /** ISO date of the latest push (falls back to updated_at) */
  updatedAt: string;
  category: string;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
}

export interface GitHubLanguageStat {
  name: string;
  count: number;
  percent: number;
}

export interface GitHubActivitySummary {
  windowDays: number;
  /** Number of public push events inside the window */
  pushEvents: number;
  /** Total public events inside the window */
  totalEvents: number;
}

export interface GitHubData {
  username: string;
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  languages: GitHubLanguageStat[];
  activity: GitHubActivitySummary | null;
  error: GitHubErrorCode | null;
  fetchedAt: string;
}
