import { Stage } from "@/components/stage/Stage";
import type { StageSlide } from "@/components/stage/Stage";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { ExperienceSlide } from "@/components/slides/ExperienceSlide";
import { GitHubSlide } from "@/components/slides/GitHubSlide";
import { IntroSlide } from "@/components/slides/IntroSlide";
import { ProjectsSlide } from "@/components/slides/ProjectsSlide";
import { SkillsSlide } from "@/components/slides/SkillsSlide";
import { getGitHubData } from "@/lib/github";

/**
 * Incremental Static Regeneration: the page is rebuilt in the background at most
 * every 15 minutes, picking up new GitHub repositories automatically.
 * Must be a literal number — keep in sync with `githubConfig.revalidateSeconds`.
 * (The webhook endpoint can refresh it instantly; see README.)
 */
export const revalidate = 900;

export default async function HomePage() {
  // Never throws: failures come back as `github.error` and the chapters show a friendly state.
  const github = await getGitHubData();

  // Order here = order on screen. `id` becomes the URL hash, e.g. /#experience
  const slides: StageSlide[] = [
    { id: "home", label: "Introduction", node: <IntroSlide /> },
    { id: "about", label: "Profile", node: <AboutSlide /> },
    { id: "experience", label: "Experience", node: <ExperienceSlide /> },
    { id: "skills", label: "Skills", node: <SkillsSlide /> },
    { id: "projects", label: "Projects", node: <ProjectsSlide github={github} /> },
    { id: "github", label: "GitHub", node: <GitHubSlide data={github} /> },
    { id: "contact", label: "Contact", node: <ContactSlide /> },
  ];

  return <Stage slides={slides} />;
}
