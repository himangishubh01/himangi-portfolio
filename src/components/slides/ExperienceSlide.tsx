import { experience } from "@/config/profile";
import { SlideTitle } from "../ui/SlideTitle";
import { ExperienceExplorer } from "./ExperienceExplorer";

export function ExperienceSlide() {
  return (
    <div className="slide-frame">
      <SlideTitle title="Experience">
        Two internships at Siemens. Descriptions are kept high-level and leave out confidential details.
      </SlideTitle>
      <ExperienceExplorer jobs={experience} />
    </div>
  );
}
