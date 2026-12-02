import { Mail, Phone } from "lucide-react";
import { profile } from "@/config/profile";
import { cn } from "@/lib/utils";
import { GitHubIcon, LinkedInIcon } from "./icons";

const linkClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-md border border-line/30 text-muted transition-colors hover:border-accent hover:text-accent";

/** GitHub, LinkedIn, email and phone icon links — all values come from profile.ts. */
export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn("flex items-center gap-2.5", className)} aria-label="Social and contact links">
      <li>
        <a href={profile.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className={linkClass}>
          <GitHubIcon className="h-[18px] w-[18px]" />
        </a>
      </li>
      <li>
        <a href={profile.linkedin.url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className={linkClass}>
          <LinkedInIcon className="h-[18px] w-[18px]" />
        </a>
      </li>
      <li>
        <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`} className={linkClass}>
          <Mail className="h-[18px] w-[18px]" />
        </a>
      </li>
      <li>
        <a href={profile.phone.href} aria-label={`Call ${profile.phone.display}`} className={linkClass}>
          <Phone className="h-[18px] w-[18px]" />
        </a>
      </li>
    </ul>
  );
}
