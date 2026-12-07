"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * Featured projects on a phone: the section pins and scrolling down slides
 * each card over the last. Reduced motion stacks them instead (phone.css).
 */
export function PhoneDeck({ side, cards }) {
  const section = useRef(null);
  const pin = useRef(null);
  const [index, setIndex] = useState(0);
  const last = cards.length - 1;

  useEffect(() => {
    const root = section.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const span = root.offsetHeight - pin.current.offsetHeight;
      const at = span > 0 ? Math.min(1, Math.max(0, -root.getBoundingClientRect().top / span)) * last : 0;
      root.querySelectorAll(".al-deck-card").forEach((card, i) => {
        card.style.transform = still.matches ? "" : `translateX(${Math.min(1, Math.max(0, i - at)) * 100}%)`;
      });
      setIndex(Math.round(at));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    still.addEventListener("change", onScroll);
    // The side switch un-hides this deck without a scroll or resize.
    const sized = new ResizeObserver(onScroll);
    sized.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      still.removeEventListener("change", onScroll);
    };
  }, [last]);

  // A recording plays only while its card is the one on screen.
  useEffect(() => {
    const root = section.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const seen = new IntersectionObserver(([entry]) => {
      root.querySelectorAll(".al-deck-card").forEach((card, i) => {
        const video = card.querySelector("video");
        if (!video) return;
        if (entry.isIntersecting && i === index) video.play().catch(() => {});
        else video.pause();
      });
    });
    seen.observe(pin.current);
    return () => seen.disconnect();
  }, [index]);

  // A keyboard user tabbing into a card that is still off to the side brings it in.
  const show = (item) => {
    const root = section.current;
    const span = root.offsetHeight - pin.current.offsetHeight;
    if (item === index || span <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY + (span * item) / last });
  };

  return (
    <section ref={section} className="al-deck" data-only={side} style={{ "--cards": cards.length }} aria-label="Featured projects">
      <div ref={pin} className="al-deck-pin">
        <h2 className="al-hd al-deck-title">Projects</h2>
        <div className="al-deck-cards">
          {cards.map((card, i) => (
            <article key={card.slug} className="al-deck-card" onFocus={() => show(i)}>
              <div className="al-deck-visual">{card.visual}</div>
              <Link href={`/projects/${card.slug}`} className="al-deck-copy">
                <h3 className="al-hd">{card.name}</h3>
                <span aria-hidden="true">→</span>
                <p>{card.line}</p>
                {card.credit ? <p className="al-deck-credit">{card.credit}</p> : null}
              </Link>
              {card.note ? <p className="al-deck-credit">{card.note}</p> : null}
            </article>
          ))}
        </div>
        <p className="al-deck-count">
          {index + 1} of {cards.length}
        </p>
      </div>
    </section>
  );
}
