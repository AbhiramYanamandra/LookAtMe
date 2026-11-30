import Image from "next/image";
import Link from "next/link";
import { profile } from "@/content/profile";
import { Part } from "./Part";
import { YearMap } from "./YearMap";
import "@/styles/about.css";

export function Background() {
  const { intro, portrait } = profile;
  return (
    <section id="background" aria-label="Background">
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
      {/* Experience and Education still live on /background. */}
      <p className="al-about-more">
        <Link href="/background">More about me</Link>
      </p>
    </section>
  );
}
