"use client";

import { useState } from "react";
import "@/styles/off-hours.css";

const COLUMNS = ["Music", "Lifting", "Motorsports", "Photography"];
const HEIGHTS = [210, 290, 170, 250];

// shortcut: labelled frames until photos land in public/, then swap each tile for next/image
export function OffHours() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="al-off">
      <p className="al-off-lede al-hd">What <span className="al-keep-case">I</span> do away from the desk.</p>
      <button
        type="button"
        className="al-off-pause"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? "Play" : "Pause"}
      </button>
      <ul className="al-off-reel" data-paused={paused || undefined}>
        {COLUMNS.map((name, column) => (
          <li key={name}>
            <div className="al-off-win">
              <div className={column % 2 ? "al-off-track is-down" : "al-off-track"}>
                {[0, 1].map((copy) => (
                  <div key={copy} aria-hidden={copy === 1 ? true : undefined}>
                    {[0, 1, 2, 3].map((photo) => (
                      <div key={photo} className="al-photo-todo al-off-tile"
                        style={{ height: HEIGHTS[(photo + column) % 4] }}>
                        {name}, photo {photo + 1} to come
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <h3 className="al-hd">{name}</h3>
          </li>
        ))}
      </ul>
    </div>
  );
}
