import { profile } from "@/content/profile";
import { SkyCanvas } from "./SkyCanvas";
import "@/styles/hero.css";

/** The first screen: the name and one line over the sky. */
export function Hero() {
  return (
    <section className="al-hero" id="home" data-magnet="" aria-labelledby="hero-name">
      <div className="al-hero-copy">
        <h1 id="hero-name" className="al-hero-name al-hd">
          {profile.name}
        </h1>
        <p className="al-hero-line">{profile.hero.line}</p>
      </div>
      <div className="al-hero-foot">
        <span>{profile.hero.study}</span>
        <SkyCanvas />
      </div>
    </section>
  );
}
