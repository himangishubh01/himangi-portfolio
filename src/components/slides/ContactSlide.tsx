import { Mail, Phone } from "lucide-react";
import { profile } from "@/config/profile";
import { GitHubIcon, LinkedInIcon } from "../ui/icons";
import { SlideTitle } from "../ui/SlideTitle";
import { ContactForm } from "./ContactForm";
import { SiteFooter } from "./SiteFooter";

const rowClass = "group flex items-center gap-4 border-b border-line/20 py-4 transition-colors hover:text-accent";
const iconClass = "h-5 w-5 shrink-0 text-muted transition-colors group-hover:text-accent";

export function ContactSlide() {
  return (
    <div className="slide-frame">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <SlideTitle title="Contact">
            Email or phone is quickest. The form works too, and it goes straight to my inbox.
          </SlideTitle>

          <ul className="mt-8 max-w-md border-t border-line/20">
            <li>
              <a href={`mailto:${profile.email}`} className={rowClass}>
                <Mail className={iconClass} aria-hidden="true" />
                <span className="min-w-0 break-all">{profile.email}</span>
              </a>
            </li>
            <li>
              <a href={profile.phone.href} className={rowClass}>
                <Phone className={iconClass} aria-hidden="true" />
                {profile.phone.display}
              </a>
            </li>
            <li>
              <a href={profile.github.url} target="_blank" rel="noopener noreferrer" className={rowClass}>
                <GitHubIcon className={iconClass} />
                <span className="min-w-0 break-all">{profile.github.url.replace("https://", "")}</span>
              </a>
            </li>
            <li>
              <a href={profile.linkedin.url} target="_blank" rel="noopener noreferrer" className={rowClass}>
                <LinkedInIcon className={iconClass} />
                <span className="min-w-0 break-all">{profile.linkedin.url.replace("https://www.", "").replace(/\/$/, "")}</span>
              </a>
            </li>
          </ul>
        </div>

        <ContactForm />
      </div>

      <SiteFooter />
    </div>
  );
}
