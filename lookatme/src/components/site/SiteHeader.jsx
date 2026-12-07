"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "@/content/profile";
import { SideSwitch } from "@/components/site/SideSwitch";
import { EMPTY_LAP, LAP_SECTORS, formatLap, getEmptyLap, getLap, subscribeLap } from "@/lib/lap";
import { glideTo } from "@/components/site/GlideScroll";

const SECTOR_COPY = {
  praxis: ["S1", "Praxis"],
  background: ["S2", "Background"],
  contact: ["S3", "Contact"],
};

export const SECTORS = LAP_SECTORS.map((id) => {
  const [code, label] = SECTOR_COPY[id];
  return { id, code, label };
});

/**
 * Pill navigation: the ay. mark, the side switch and the links sit in one
 * centered pill.
 *
 * `landing` fixes it to the window and links the three sectors of the landing
 * page. RacingLine publishes each sector's lap time and which one is active.
 * Elsewhere it links the pages, untimed, in normal flow.
 *
 * On a phone the sector times hide and the links wrap inside the pill.
 * The bar stays pinned, slides away while you scroll down, and comes back
 * as soon as you scroll up.
 */
export function SiteHeader({ landing = false }) {
  const pathname = usePathname();
  const lap = useSyncExternalStore(subscribeLap, getLap, getEmptyLap);
  const times = landing ? lap.times : EMPTY_LAP.times;
  const active = landing ? lap.active : null;
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const button = useRef(null);
  const menu = useRef(null);

  const links = [
    { href: "/projects", label: "Projects", current: pathname.startsWith("/projects") },
    { href: "/#background", label: "Background", current: pathname.startsWith("/experience") },
  ];

  // Hide on the way down, show on the way up. Only the phone CSS acts on it.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 80);
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // A new page closes the menu.
  useEffect(() => setOpen(false), [pathname]);

  // While open: the page doesn't scroll, focus starts on the first link and
  // stays inside the menu, and Escape closes it.
  useEffect(() => {
    if (!open) return undefined;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const items = () => [...menu.current.querySelectorAll("a, button")];
    menu.current.querySelector(".al-menu-links a")?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
      if (event.key !== "Tab") return;
      const list = items();
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  const goHome = (event) => {
    setOpen(false);
    if (pathname !== "/") return;
    event.preventDefault();
    glideTo(0);
  };

  return (
    <>
      <header
        className={`al-header${landing ? " al-header--landing" : " al-header--static"}`}
        data-hidden={hidden && !open ? "" : undefined}
        data-scrolled={scrolled ? "" : undefined}
      >
        <nav className="al-pill" aria-label="Main navigation">
          <Link href="/" className="al-pill-logo" aria-label={`${profile.name} — home`} onClick={goHome}>
            ay<span>.</span>
          </Link>
          <SideSwitch />
          {landing ? (
            SECTORS.map((sector) => (
              <a key={sector.id} href={`#${sector.id}`} className="al-sector" aria-current={active === sector.id ? "true" : undefined}>
                <span className="al-sector-label">
                  <span>{sector.code}</span>
                  <span>{sector.label}</span>
                </span>
                <span className="al-sector-time" data-run={times[sector.id] != null ? "" : undefined}>{formatLap(times[sector.id])}</span>
              </a>
            ))
          ) : (
            <>
              {links.map((link) => (
                <Link key={link.href} href={link.href} aria-current={link.current ? "page" : undefined}>
                  {link.label}
                </Link>
              ))}
              <a href={profile.resume} target="_blank" rel="noopener noreferrer">
                Résumé
              </a>
              <a href="#contact">Contact</a>
            </>
          )}
          <button ref={button} type="button" className="al-menu-button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(true)}>
            Menu
            <Menu aria-hidden="true" />
          </button>
        </nav>
      </header>

      {/* Outside the header: the header moves when it hides, and a fixed
          element inside a moved one would move with it. */}
      <div ref={menu} id="site-menu" className="al-menu" role="dialog" aria-modal="true" aria-label="Menu" data-open={open ? "" : undefined} inert={!open}>
        <div className="al-menu-top">
          <Link href="/" className="al-pill-logo" aria-label={`${profile.name} — home`} onClick={goHome}>
            ay<span>.</span>
          </Link>
          <button type="button" className="al-menu-button" onClick={close}>
            Close
            <X aria-hidden="true" />
          </button>
        </div>
        <nav className="al-menu-links" aria-label="Main navigation">
          {landing && (
            <a href="#praxis" onClick={() => setOpen(false)}>
              Praxis
            </a>
          )}
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={link.current ? "page" : undefined} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            Résumé
            <ArrowUpRight aria-hidden="true" />
          </a>
          <a href="#contact" onClick={() => setOpen(false)}>
            Contact
            <ArrowUpRight aria-hidden="true" />
          </a>
        </nav>
        <p className="al-menu-social">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <span aria-hidden="true">·</span>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </p>
      </div>
    </>
  );
}
