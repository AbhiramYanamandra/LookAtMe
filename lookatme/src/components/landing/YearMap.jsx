"use client";

import { useEffect, useRef, useState } from "react";
import { ARCS, CITIES, LAST_YEAR, MOVES, cityIn } from "@/content/moves";

const FIRST_YEAR = MOVES[0][0];

/** Where the owner has lived, scrubbed or played year by year. */
export function YearMap() {
  const [year, setYear] = useState(FIRST_YEAR);
  const timer = useRef(null);
  const city = cityIn(year);
  const latest = ARCS.findLastIndex(([from]) => year >= from);

  useEffect(() => () => clearInterval(timer.current), []);

  const scrub = (next) => {
    clearInterval(timer.current);
    setYear(next);
  };

  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrub(LAST_YEAR);
      return;
    }
    scrub(FIRST_YEAR);
    let next = FIRST_YEAR;
    timer.current = setInterval(() => {
      next += 1;
      setYear(next);
      if (next >= LAST_YEAR) clearInterval(timer.current);
    }, 140);
  };

  return (
    <div className="al-map">
      <div className="al-map-sheet">
        <svg viewBox="0 0 1000 683" aria-hidden="true">
          <defs>
            <pattern id="al-map-dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="1.2" />
            </pattern>
          </defs>
          <rect width="1000" height="683" fill="url(#al-map-dots)" />
          <use className="al-map-land" href="/images/map/land.svg#land" />
          {ARCS.map(([from, d], i) => (
            <path key={from} className={i === latest ? "al-map-arc is-latest" : "al-map-arc"}
              d={d} pathLength="1" strokeDashoffset={year >= from ? 0 : 1} />
          ))}
        </svg>
        {CITIES.map(({ name, x, y }) => (
          <span key={name} className={name === city.name ? "al-map-city is-here" : "al-map-city"}
            style={{ left: `${x / 10}%`, top: `${(y / 683) * 100}%` }} aria-hidden="true">
            {name}
          </span>
        ))}
      </div>
      <label className="al-map-slider">
        <span>{FIRST_YEAR}</span>
        <input type="range" min={FIRST_YEAR} max={LAST_YEAR} value={year} aria-label="Year"
          aria-valuetext={`${year}, ${city.name}`}
          onChange={(event) => scrub(Number(event.target.value))} />
        <span>{LAST_YEAR}</span>
      </label>
      <div className="al-map-caption">
        <span className="al-map-year al-hd">{year}</span>
        <p>{city.note}</p>
        <button type="button" onClick={play}>Play</button>
      </div>
      <div className="al-map-photos">
        {[1, 2, 3].map((n) => (
          <div key={n} className="al-photo-todo">{city.name}, photo {n} to come</div>
        ))}
      </div>
    </div>
  );
}
