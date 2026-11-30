"use client";

import { useState } from "react";
import { SkillIcon } from "@/components/home/SkillIcon";
import { ALL_SKILLS } from "@/content/skills";
import "@/styles/skills.css";

// Logos drawn as a band across the icon square; the stylesheet gives them room.
const WIDE = new Set(["amd", "kicad"]);

const ROWS = [
  ["software", "Software and machine learning", ALL_SKILLS.filter((skill) => skill.kind !== "hardware")],
  ["hardware", "Hardware and embedded", ALL_SKILLS.filter((skill) => skill.kind === "hardware")],
];

export function SkillsMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="al-sk" aria-label="Skills" data-magnet="" data-paused={paused || undefined}>
      <div className="al-sk-head">
        <h2>Things I build with</h2>
        <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className="al-sk-rows">
        {ROWS.map(([side, name, skills]) => (
          <div key={side} className="al-sk-row" data-row={side} role="group" aria-label={name}>
            {/* The second copy closes the loop. */}
            {[false, true].map((copy) => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {skills.map((skill) => (
                  <li key={skill.label} className={WIDE.has(skill.icon) ? "al-sk-wide" : undefined}>
                    <SkillIcon name={skill.icon} />
                    {skill.label}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
      <p className="al-sk-foot">
        <span data-for="software">Software and machine learning first, hardware and embedded second.</span>
        <span data-for="hardware">Hardware and embedded first, software and machine learning second.</span>
        <span className="al-sk-hint">Hover to pause.</span>
      </p>
    </section>
  );
}
