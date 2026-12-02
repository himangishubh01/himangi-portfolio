import { Download, FileText, LayoutGrid, MessageCircle } from "lucide-react";
import { experience, profile } from "@/config/profile";
import { IntroGraph } from "../stage/IntroGraph";
import { IconAction } from "../ui/IconAction";
import { SocialLinks } from "../ui/SocialLinks";

export function IntroSlide() {
  const current = experience.find((job) => job.status === "ongoing");

  return (
    <div className="slide-frame">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-8">
        <div>
          {current && (
            <p className="flex items-center gap-2.5 text-sm text-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-signal" />
              {current.role}, currently at {current.company}
            </p>
          )}

          <h1 className="mt-7 font-display text-[length:clamp(3.5rem,min(9vw,14vh),7.5rem)] font-semibold leading-[0.9] tracking-[-0.03em]">
            {profile.name.split(" ").map((word) => (
              <span key={word} className="block">
                {word}
              </span>
            ))}
          </h1>

          <p className="mt-6 font-display text-xl font-medium text-accent sm:text-2xl">{profile.headline}</p>
          <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-muted sm:text-lg">{profile.intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3" role="group" aria-label="Main actions">
            <IconAction href="#projects" label="View projects" primary>
              <LayoutGrid className="h-6 w-6" aria-hidden="true" />
            </IconAction>
            <IconAction href="#contact" label="Contact me">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </IconAction>
            <IconAction href={profile.resume.path} label="View resume" external>
              <FileText className="h-6 w-6" aria-hidden="true" />
            </IconAction>
            <IconAction href={profile.resume.path} label="Download resume" download={profile.resume.downloadName}>
              <Download className="h-6 w-6" aria-hidden="true" />
            </IconAction>
          </div>

          <SocialLinks className="mt-9" />
        </div>

        <IntroGraph />
      </div>

    </div>
  );
}
