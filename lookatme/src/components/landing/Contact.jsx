"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { profile } from "@/content/profile";
import {
  EMPTY_LAP,
  LAP_KEY,
  LAP_SECTORS,
  formatLap,
  getEmptyLap,
  getLap,
  readLap,
  slowSpans,
  subscribeLap,
  tracePath,
} from "@/lib/lap";
import "@/styles/contact.css";

const handle = (url) => url.split("/").filter(Boolean).pop();

const LINKS = [
  { label: "GitHub", value: handle(profile.github), cta: "Open", href: profile.github, external: true },
  { label: "LinkedIn", value: profile.name, cta: "Open", href: profile.linkedin, external: true },
  { label: "Résumé", value: "One page, PDF", cta: "Download", href: profile.resume, download: true },
];

function loadGhost() {
  try {
    return readLap(JSON.parse(localStorage.getItem(LAP_KEY) || "null"));
  } catch {
    return null;
  }
}

/** Sector lines on the same track the sampler uses, from Praxis to the page end. */
function sectorMarks() {
  const scroller = document.scrollingElement || document.documentElement;
  const y = scroller.scrollTop;
  const end = document.querySelector(".al-footer") || document.querySelector("main");
  const total = end ? end.getBoundingClientRect().bottom + y : scroller.scrollHeight;
  const praxis = document.getElementById("praxis");
  const origin = praxis ? praxis.getBoundingClientRect().top + y : 0;
  const length = total - scroller.clientHeight / 2 - origin;
  const mark = (id) => {
    const node = document.getElementById(id);
    if (!node || length <= 0) return 0;
    return Math.max(0, Math.min(1000, ((node.getBoundingClientRect().top + y - origin) / length) * 1000));
  };
  return [
    ["S1", 0],
    ["S2", mark("background")],
    ["S3", mark("contact")],
  ];
}

export function Contact() {
  const lap = useSyncExternalStore(subscribeLap, getLap, getEmptyLap);
  const times = lap.times || EMPTY_LAP.times;
  const live = lap.bins || [];
  const [ghost, setGhost] = useState(null);
  const [marks, setMarks] = useState([
    ["S1", 0],
    ["S2", 0],
    ["S3", 0],
  ]);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);

  useEffect(() => {
    setGhost(loadGhost());
    const measure = () => setMarks(sectorMarks());
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      clearTimeout(copyTimer.current);
    };
  }, []);

  const sum = LAP_SECTORS.reduce((total, id) => total + (times[id] || 0), 0);
  const ghostBins = ghost?.bins || [];
  const peak = Math.max(1, ...live.filter((value) => value != null), ...ghostBins.filter((value) => value != null));
  const grid = marks
    .slice(1)
    .map(([, x]) => "M" + x.toFixed(1) + " 0V200")
    .join("");
  const ghostLabel = ghost ? "Last lap " + formatLap(ghost.total) : "No earlier lap in this browser yet";

  function copyEmail() {
    const write = navigator.clipboard?.writeText(profile.email);
    if (!write) return;
    write.then(() => {
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    }, () => {});
  }

  return (
    <section id="contact" className="al-contact" data-magnet="" aria-labelledby="contact-title">
      <div className="al-contact-head">
        <h2 id="contact-title" className="al-hd">Contact</h2>
        <p className="al-contact-lap">
          <span>Your lap</span>
          <span className="al-contact-total">{formatLap(sum || null)}</span>
          <span className="al-contact-splits">
            S1 {formatLap(times.praxis)}, S2 {formatLap(times.background)}, S3 {formatLap(times.contact)}. Timed in your browser and sent nowhere.
          </span>
        </p>
      </div>

      <figure className="al-contact-trace">
        <div className="al-contact-key">
          <span>(Telemetry)</span>
          <span className="al-contact-legend">
            <span><i className="al-contact-swatch" aria-hidden="true" />This lap</span>
            <span><i className="al-contact-swatch al-contact-swatch--ghost" aria-hidden="true" />{ghostLabel}</span>
          </span>
        </div>
        <div className="al-contact-plot">
          <svg role="img" aria-label={"Speed trace of your scroll through the page, sector by sector" + (ghost ? ", drawn over your last lap." : ".")} viewBox="0 0 1000 200" preserveAspectRatio="none">
            {slowSpans(live, peak * 0.12).map((span) => (
              <rect key={span.x} className="al-contact-slow" x={span.x} y="0" width={span.w} height="200" />
            ))}
            <path d={grid} />
            <path className="al-contact-ghost" d={tracePath(ghostBins, peak)} />
            <path className="al-contact-live" d={tracePath(live, peak)} />
          </svg>
          {marks.map(([label, x]) => (
            <span key={label} className="al-contact-tick" style={{ left: (x / 10).toFixed(2) + "%" }}>{label}</span>
          ))}
        </div>
        <figcaption>How fast you scrolled at each point of the page. The low, shaded stretches are where you slowed down to read. Your last lap is kept in this browser only and sent nowhere.</figcaption>
      </figure>

      <ul className="al-contact-links">
        <li className="al-contact-row">
          <span className="al-contact-label">Email</span>
          <a className="al-contact-value" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button type="button" className="al-cta al-contact-copy" data-copied={copied ? "" : undefined} onClick={copyEmail}>
            {copied ? "Copied" : "Copy"}
          </button>
        </li>
        {LINKS.map((link) => (
          <li key={link.label}>
            <a className="al-contact-row" href={link.href} download={link.download || undefined} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>
              <span className="al-contact-label">{link.label}</span>
              <span className="al-contact-value">{link.value}</span>
              <span className="al-cta">{link.cta}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
