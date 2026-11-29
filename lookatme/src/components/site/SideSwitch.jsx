"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SIDES, SIDE_BG, SIDE_KEY, resolveSide } from "@/lib/side";

const WIPE = { duration: 600, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "forwards" };
let wiping = false;
let chosen = null; // keeps the choice for this visit when storage is blocked

const currentSide = () => document.documentElement.dataset.side ?? "software";

function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-side"] });
  return () => observer.disconnect();
}

/** The side in view, for components that change content or order with it. */
export function useSide() {
  return useSyncExternalStore(subscribe, currentSide, () => "software");
}

function applySide(side) {
  document.documentElement.dataset.side = side;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SIDE_BG[side]);
}

function storedSide() {
  if (chosen) return chosen;
  try {
    return localStorage.getItem(SIDE_KEY);
  } catch {
    return null;
  }
}

/** Remember the visitor's choice and change sides behind a sheet of the other surface. */
export async function chooseSide(side) {
  if (wiping) return;
  chosen = side;
  try {
    localStorage.setItem(SIDE_KEY, side);
  } catch { /* The choice then lasts for this visit only. */ }
  if (side === currentSide()) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate) {
    applySide(side);
    return;
  }
  wiping = true;
  const sheet = document.body.appendChild(document.createElement("div"));
  sheet.className = "al-wipe";
  sheet.setAttribute("aria-hidden", "true");
  sheet.style.background = SIDE_BG[side];
  try {
    await sheet.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], WIPE).finished;
    applySide(side);
    await sheet.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], WIPE).finished;
  } finally {
    applySide(side);
    sheet.remove();
    wiping = false;
  }
}

/**
 * Without a stored choice, moving to a page that is not a project returns to
 * software. Opening a project from inside the site keeps the side in view;
 * only a direct visit follows the project (the pre-paint script in layout.js).
 */
export function SideSync() {
  const pathname = usePathname();
  useEffect(() => {
    // Re-applied on project pages too: navigating restores the theme-color meta.
    const keep = /^\/projects\/./.test(pathname);
    applySide(keep ? currentSide() : resolveSide(storedSide(), pathname, []));
  }, [pathname]);
  return null;
}

export function SideSwitch() {
  const side = useSide();
  return (
    <div className="al-sides" role="group" aria-label="Choose a side">
      {SIDES.map((value) => (
        <button key={value} type="button" data-value={value} aria-pressed={side === value} onClick={() => chooseSide(value)}>
          {value === "software" ? "Software" : "Hardware"}
        </button>
      ))}
    </div>
  );
}
