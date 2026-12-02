import { about, education } from "@/config/profile";
import { cn } from "@/lib/utils";
import { SlideTitle } from "../ui/SlideTitle";

export function AboutSlide() {
  const [lead, ...rest] = about.paragraphs;

  return (
    <div className="slide-frame">
      <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <SlideTitle title="Profile" />
          <p className="mt-8 max-w-[38rem] text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{lead}</p>
          <div className="mt-6 max-w-[38rem] space-y-4 text-base leading-relaxed text-muted">
            {rest.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>

        <div className="space-y-12 lg:pt-3">
          <section aria-labelledby="education-heading">
            <h3 id="education-heading" className="font-display text-2xl font-semibold">
              Education
            </h3>
            <ol className="relative mt-6 space-y-8 border-l border-line/30 pl-7">
              {education.map((item) => (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -left-[2.2rem] top-1.5 h-3 w-3 rounded-full border-2 border-accent",
                      item.status === "ongoing" ? "bg-accent" : "bg-bg",
                    )}
                  />
                  <p className="text-sm text-accent">{item.statusLabel}</p>
                  <h4 className="mt-1 font-display text-xl font-medium leading-snug">{item.degree}</h4>
                  <p className="mt-1 text-base">{item.institution}</p>
                  <p className="mt-1 text-sm text-muted">
                    {item.period}, {item.location}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="interests-heading">
            <h3 id="interests-heading" className="font-display text-2xl font-semibold">
              Technical interests
            </h3>
            <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm text-muted sm:grid-cols-2">
              {about.interests.map((interest) => (
                <li key={interest} className="border-b border-line/15 pb-2">
                  {interest}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
