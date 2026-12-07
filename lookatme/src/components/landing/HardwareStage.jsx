"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSide } from "@/components/site/SideSwitch";
import { WORK_STEP, jumpOffset, stageProgress } from "@/lib/work-stage";
import "@/styles/hardware-stage.css";

function openIndex() {
  const details = document.querySelector("#index details");
  if (details) details.open = true;
}

function Drawing({ plate }) {
  const pair = plate.shots.length > 1;
  return (
    <div className="al-hw-draw" data-mat={plate.mat ? "" : undefined}>
      {plate.mat ? (
        <>
          {/* shortcut: rulers stay unnumbered, content files give no board millimetres for a 1:1 drawing */}
          <div className="al-hw-mat" aria-hidden="true" />
          <div className="al-hw-ruler al-hw-ruler-x" aria-hidden="true" />
          <div className="al-hw-ruler al-hw-ruler-y" aria-hidden="true" />
        </>
      ) : (
        <div className="al-hw-sheet" aria-hidden="true" />
      )}
      <div className={pair ? "al-hw-pair" : "al-hw-shot"}>
        {plate.shots.map((shot) => (
          <figure key={shot.src}>
            {shot.label ? <figcaption className="al-hw-silk">{shot.label}</figcaption> : null}
            <div className="al-hw-frame">
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                sizes={pair ? "240px" : "640px"}
                className={pair ? "al-hw-img al-hw-pixel" : "al-hw-img"}
              />
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

/** Pinned hardware stage. One catalogue plate per featured project. */
export function HardwareStage({ plates, total }) {
  const sectionRef = useRef(null);
  const side = useSide();
  const [index, setIndex] = useState(0);
  const [phone, setPhone] = useState(false);
  const count = plates.length;
  const plate = plates[index] ?? plates[0];

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || count < 1) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 700px)");
    let reduce = media.matches;
    let isPhone = narrow.matches;
    setPhone(isPhone);
    let frame = 0;

    const paint = () => {
      frame = 0;
      if (isPhone) return;
      const local = -section.getBoundingClientRect().top;
      const progress = stageProgress(local, count, WORK_STEP, reduce);
      setIndex((current) => (current === progress.index ? current : progress.index));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onReduce = () => {
      reduce = media.matches;
      paint();
    };
    const onNarrow = () => {
      isPhone = narrow.matches;
      setPhone(isPhone);
      paint();
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    media.addEventListener("change", onReduce);
    narrow.addEventListener("change", onNarrow);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      media.removeEventListener("change", onReduce);
      narrow.removeEventListener("change", onNarrow);
      cancelAnimationFrame(frame);
    };
  }, [count, side]);

  if (!plate) return null;

  const jump = (item) => {
    if (window.matchMedia("(max-width: 700px)").matches) {
      setIndex(item);
      return;
    }
    const section = sectionRef.current;
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = section.getBoundingClientRect().top + window.scrollY + jumpOffset(item);
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };

  const cells = [
    ["Drawing no.", plate.drawingNo],
    ["Title", plate.name],
    plate.issued ? ["Issued", plate.issued] : null,
    ["Sheet", `${index + 1} of ${count}`],
    ["Scale", plate.scale],
    plate.drawnFor ? ["Drawn for", plate.drawnFor] : null,
  ].filter(Boolean);

  return (
    <section
      ref={sectionRef}
      id="work-hardware"
      className="al-hw"
      data-only="hardware"
      data-work-stage="hardware"
      data-work-step={WORK_STEP}
      style={{ "--steps": count, "--step": `${WORK_STEP}px` }}
      aria-labelledby="work-hardware-title"
    >
      {plates.map((item, itemIndex) => (
        <div
          key={item.slug}
          id={`work-${item.slug}`}
          className="al-work-snap"
          data-magnet=""
          data-project={item.slug}
          style={{ top: phone ? 0 : jumpOffset(itemIndex) }}
          aria-hidden="true"
        />
      ))}
      <div className="al-hw-pin">
        <div className="al-hw-bar">
          <div className="al-hw-jumps" role="group" aria-label="Featured projects">
            {plates.map((item, itemIndex) => (
              <button
                key={item.slug}
                type="button"
                className="al-hw-jump"
                aria-current={itemIndex === index ? "true" : undefined}
                onClick={() => jump(itemIndex)}
              >
                <span>{String(itemIndex + 1).padStart(2, "0")}</span> {item.name}
              </button>
            ))}
          </div>
          <a className="al-hw-all" href="#index" onClick={openIndex}>
            All {total} projects
          </a>
        </div>

        <div className="al-hw-stage">
          <ol className="al-hw-rows">
            {plates.map((item, itemIndex) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className="al-hw-row"
                  aria-current={itemIndex === index ? "true" : undefined}
                  onClick={() => jump(itemIndex)}
                >
                  {itemIndex === index ? <i className="al-hw-tape" aria-hidden="true" /> : null}
                  <span className="al-hw-id">{item.drawingNo}</span>
                  <span className="al-hw-name">{item.name}</span>
                  <span className="al-hw-leader" aria-hidden="true" />
                  {item.credit ? <span className="al-hw-who">{item.credit}</span> : null}
                </button>
              </li>
            ))}
          </ol>

          <figure className="al-hw-plate">
            <Drawing plate={plate} />
            <aside className="al-hw-rail">
              <div className="al-hw-rail-body">
                <p className="al-hw-line">{plate.line}</p>
                {plate.rail.map((block) => (
                  <div key={block.heading}>
                    <p className="al-hw-h">{block.heading}</p>
                    <dl>
                      {block.rows.map((row) => (
                        <div key={row.a} className="al-hw-part">
                          <dt>{row.a}</dt>
                          <dd>{row.b}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
                {plate.note ? <p className="al-hw-note">{plate.note}</p> : null}
              </div>
              <Link className="al-hw-case" href={`/projects/${plate.slug}`}>
                Open the case study
              </Link>
            </aside>
            <div className="al-hw-title">
              {cells.map(([key, value]) => (
                <div key={key} className="al-hw-cell" data-wide={key === "Title" || key === "Drawn for" ? "" : undefined}>
                  <span className="al-hw-h">{key}</span>
                  {key === "Title" ? <h3 id="work-hardware-title">{value}</h3> : <span>{value}</span>}
                </div>
              ))}
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
