import Image from "next/image";
import { profile } from "@/config/profile";
import type { GitHubData } from "@/types";
import { formatDate } from "@/lib/utils";
import { buttonStyles } from "../ui/button-styles";
import { GitHubIcon } from "../ui/icons";
import { SlideTitle } from "../ui/SlideTitle";

export function GitHubSlide({ data }: { data: GitHubData }) {
  const profileUrl = data.profile?.profileUrl ?? profile.github.url;
  const repoCount = data.profile?.publicRepos ?? data.repos.length;
  const recent = data.repos.slice(0, 4);
  const windowDays = data.activity?.windowDays ?? 30;

  const stats: Array<{ label: string; value: string }> = [
    { label: "Public repositories", value: data.error ? "–" : String(repoCount) },
    { label: "Followers", value: data.profile ? String(data.profile.followers) : "–" },
    { label: `Pushes in the last ${windowDays} days`, value: data.activity ? String(data.activity.pushEvents) : "–" },
    { label: `Public events in ${windowDays} days`, value: data.activity ? String(data.activity.totalEvents) : "–" },
  ];

  return (
    <div className="slide-frame">
      <SlideTitle title="GitHub">Live numbers from my public repositories. They refresh automatically.</SlideTitle>

      {data.error && (
        <p role="alert" className="mt-8 max-w-2xl border-l-2 border-signal pl-4 text-muted">
          Live GitHub data is unavailable right now
          {data.error === "rate_limited" ? " (API limit reached)" : ""}. My latest work is always on my{" "}
          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">
            GitHub profile
          </a>
          .
        </p>
      )}

      <div className="mt-10 grid gap-12 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-20">
        <div>
          <div className="flex items-center gap-4">
            {data.profile ? (
              <Image
                src={data.profile.avatarUrl}
                alt={`${data.profile.login} GitHub avatar`}
                width={56}
                height={56}
                className="h-14 w-14 rounded-full border border-line/30"
              />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line/30 text-muted">
                <GitHubIcon className="h-6 w-6" />
              </span>
            )}
            <p className="font-display text-2xl font-semibold">@{data.username}</p>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-7">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="font-display text-5xl font-semibold leading-none">{s.value}</dd>
                <dt className="mt-2 text-sm text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-sm text-sm text-muted">
            Activity counts come from GitHub&apos;s public events feed, so they cover recent public work only.
          </p>

          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={`${buttonStyles("primary", "lg")} mt-8`}>
            <GitHubIcon className="h-4 w-4" />
            GitHub Profile
          </a>
        </div>

        <div className="space-y-12">
          <section aria-labelledby="languages-heading">
            <h3 id="languages-heading" className="font-display text-2xl font-semibold">
              Most-used languages
            </h3>
            <p className="mt-1 text-sm text-muted">Share of public repositories by main language.</p>
            {data.languages.length > 0 ? (
              <ul className="mt-5 space-y-4">
                {data.languages.map((lang) => (
                  <li key={lang.name}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="text-base">{lang.name}</span>
                      <span className="text-muted">
                        {lang.count} {lang.count === 1 ? "repository" : "repositories"}, {lang.percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line/15" role="presentation">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(lang.percent, 3)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-muted">Language data appears once public repositories are available.</p>
            )}
          </section>

          <section aria-labelledby="recent-heading">
            <h3 id="recent-heading" className="font-display text-2xl font-semibold">
              Recently updated
            </h3>
            {recent.length > 0 ? (
              <ul className="mt-4 divide-y divide-line/20 border-y border-line/20">
                {recent.map((repo) => (
                  <li key={repo.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                    <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-base font-medium transition-colors hover:text-accent">
                      {repo.name}
                    </a>
                    <span className="text-sm text-muted">
                      {repo.language ? `${repo.language}, ` : ""}
                      {formatDate(repo.updatedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted">No public repositories to show yet.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
