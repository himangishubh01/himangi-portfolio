import { skills } from "@/config/profile";
import { SlideTitle } from "../ui/SlideTitle";
import { SkillsExplorer } from "./SkillsExplorer";

export function SkillsSlide() {
  return (
    <div className="slide-frame">
      <SlideTitle title="Skills">
        Grouped by area. Foundational means I use it comfortably but am still building depth.
      </SlideTitle>
      <SkillsExplorer categories={skills} />
    </div>
  );
}
