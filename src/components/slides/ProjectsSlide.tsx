import { featuredProjects, profile } from "@/config/profile";
import type { GitHubData } from "@/types";
import { ProjectsExplorer } from "./ProjectsExplorer";

/**
 * Two clearly separated groups:
 *  1. Featured projects — hand-written in src/config/profile.ts
 *  2. On GitHub — fetched automatically from the GitHub API (server-side, cached + revalidated)
 */
export function ProjectsSlide({ github }: { github: GitHubData }) {
  return (
    <div className="slide-frame">
      <ProjectsExplorer
        featured={featuredProjects}
        repos={github.repos}
        error={github.error}
        profileUrl={github.profile?.profileUrl ?? profile.github.url}
      />
    </div>
  );
}
