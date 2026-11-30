import Image from "next/image";
import { profile } from "@/content/profile";
import { getPublishedExperience, toRoleSummary } from "@/lib/experience";
import { Education } from "./Education";
import { Experience } from "./Experience";
import { OffHours } from "./OffHours";
import { Part } from "./Part";
import { YearMap } from "./YearMap";
import "@/styles/about.css";

export function Background() {
  const { intro, portrait } = profile;
  // The most recently started role comes first, and opens with its detail showing.
  const roles = getPublishedExperience()
    .map(toRoleSummary)
    .sort((a, b) => b.start.localeCompare(a.start));
  return (
    <section id="background" data-magnet="" aria-label="Background">
      <Part label="About" defaultOpen>
        <div className="al-about">
          <div className="al-about-copy">
            <p className="al-about-heading al-hd">{intro.heading}</p>
            <p className="al-about-lead">{intro.lead}</p>
            <Image className="al-about-portrait" src={portrait.src} alt={portrait.alt}
              width={portrait.width} height={portrait.height}
              sizes="(max-width: 700px) 100vw, 460px" />
          </div>
          <YearMap />
        </div>
      </Part>
      <Part id="experience" label="Experience" defaultOpen>
        <Experience roles={roles} />
      </Part>
      <Part label="Education">
        <Education />
      </Part>
      <Part label="Off hours">
        <OffHours />
      </Part>
    </section>
  );
}
