import { profile } from "@/config/profile";
import { GitHubIcon, LinkedInIcon } from "../ui/icons";

const linkClass = "inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-line/20 pt-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-display text-xl font-semibold">{profile.name}</p>
          <p className="mt-1 text-sm text-muted">{profile.headline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <a href={profile.github.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
            </li>
            <li>
              <a href={profile.linkedin.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <LinkedInIcon className="h-4 w-4" /> LinkedIn
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} className={linkClass}>
                Email
              </a>
            </li>
            <li>
              <a href={profile.phone.href} className={linkClass}>
                Phone
              </a>
            </li>
            <li>
              <a href={profile.resume.path} target="_blank" rel="noopener noreferrer" className={linkClass}>
                View Resume
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mt-6 text-xs text-muted">© {year} {profile.name}. All rights reserved.</p>
    </footer>
  );
}
