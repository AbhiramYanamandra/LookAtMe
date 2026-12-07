"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ThesisFigure } from "@/components/project/ThesisFigure";
import { EVENT, GUESTS } from "@/lib/wya";
import { WORK_STEP, jumpOffset, stagePose, stageProgress } from "@/lib/work-stage";
import { glideTo } from "@/components/site/GlideScroll";

const BASE_GOING = GUESTS.filter((guest) => guest.status === "yes").length;
const BASE_MAYBE = GUESTS.filter((guest) => guest.status === "maybe").length;

const ANSWERS = [
  ["yes", "I’m in", "You’re in"],
  ["maybe", "Maybe", "Maybe"],
  ["no", "Can’t go", "Can’t go"],
];

export function WyaPhone() {
  const [answer, setAnswer] = useState(null);
  const going = BASE_GOING + (answer === "yes" ? 1 : 0);
  const maybe = BASE_MAYBE + (answer === "maybe" ? 1 : 0);
  const open = answer === "yes" || answer === "maybe";
  const note = open
    ? answer === "maybe"
      ? "You said maybe, so you’re in the chat"
      : "You’re in, so you’re in the chat"
    : answer === "no"
      ? "You can’t go, so the chat stays closed."
      : "Answer I’m in or maybe and the event chat opens.";

  return (
    <div
      className="al-phone"
      style={{ "--wya": EVENT.theme.base, "--wya-ink": EVENT.theme.ink, "--wya-shape": EVENT.theme.shape }}
    >
      <i className="al-phone-key al-phone-key-a" aria-hidden="true" />
      <i className="al-phone-key al-phone-key-b" aria-hidden="true" />
      <i className="al-phone-key al-phone-key-c" aria-hidden="true" />
      <i className="al-phone-key al-phone-key-d" aria-hidden="true" />
      <div className="al-phone-bezel">
        <div className="al-phone-screen">
          <i className="al-phone-glow" aria-hidden="true" />
          <i className="al-phone-island" aria-hidden="true" />
          <div className="al-phone-body">
            <div className="al-phone-who">
              <span aria-hidden="true">{EVENT.host[0]}</span>
              <span>
                <b>{EVENT.host}</b> invited you
              </span>
              <b className="al-phone-mark">
                wya<span>.</span>
              </b>
            </div>
            <div className="al-phone-card">
              <span className="al-phone-badge">{going} going</span>
              <span className="al-phone-script">{EVENT.title}</span>
              <span className="al-phone-when">{EVENT.when}</span>
            </div>
            <p className="al-phone-tally">
              <b>{going} going</b> · {maybe} maybe
            </p>
            <p className="al-phone-chat">{note}</p>
            <div className="al-phone-answers" role="group" aria-label="Your answer">
              {ANSWERS.map(([id, label, pressed]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={answer === id}
                  data-yes={id === "yes" ? "" : undefined}
                  onClick={() => setAnswer((current) => (current === id ? null : id))}
                >
                  {answer === id ? pressed : label}
                </button>
              ))}
            </div>
          </div>
          <i className="al-phone-bar" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/** The recorded walkthrough of the app. */
function AppWindow({ project, player }) {
  const { video, onTime } = player;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <video
      ref={video}
      onTimeUpdate={(event) => onTime(event.currentTarget.currentTime)}
      poster={`${project.walkthrough}.jpg`}
      aria-label={`Recording of ${project.name}: log in, create a presentation, add text and a slide`}
      autoPlay={!still}
      controls
      loop
      muted
      playsInline
    >
      <source src={`${project.walkthrough}.webm`} type="video/webm" />
      <source src={`${project.walkthrough}.mp4`} type="video/mp4" />
    </video>
  );
}

function Device({ project, live, player }) {
  if (project.kind === "phone") return <WyaPhone />;
  if (project.kind === "figure") {
    return (
      <div className="al-work-figure">
        <ThesisFigure compact wipe={player.wipe} onWipe={player.setWipe} />
      </div>
    );
  }
  if (project.kind === "browser" && project.cover?.width) {
    return (
      <div className="al-work-browser">
        <div className="al-work-traffic" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        {live && project.walkthrough ? (
          <AppWindow project={project} player={player} />
        ) : (
          <Image
            src={project.cover.src}
            alt={project.cover.alt}
            width={project.cover.width}
            height={project.cover.height}
            sizes="560px"
          />
        )}
      </div>
    );
  }
  return null;
}

function openIndex() {
  const details = document.querySelector("#index details");
  if (details) details.open = true;
}

/** Pinned software stage. The section is one viewport plus a step per project. */
export function SoftwareStage({ projects, total }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [phone, setPhone] = useState(false);
  const count = projects.length;
  const video = useRef(null);
  const [time, setTime] = useState(0);
  const [wipe, setWipe] = useState(50);
  const player = { video, onTime: setTime, wipe, setWipe };
  const project = projects[index] ?? projects[0];

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || count < 1) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 700px)");
    let reduce = media.matches;
    let isPhone = narrow.matches;
    setPhone(isPhone);
    let frame = 0;

    const apply = (pose) => {
      const pin = pinRef.current;
      if (!pin) return;
      pin.style.setProperty("--scale", pose.scale.toFixed(3));
      pin.style.setProperty("--rot", `${pose.rotate.toFixed(2)}deg`);
      pin.style.setProperty("--dy", `${pose.y.toFixed(1)}px`);
      pin.style.setProperty("--dx", `${pose.x.toFixed(2)}vw`);
      pin.style.setProperty("--rise", `${pose.rise.toFixed(2)}vh`);
      pin.style.setProperty("--tilt", `${pose.tilt.toFixed(2)}deg`);
      pin.style.setProperty("--yaw", `${pose.yaw.toFixed(2)}deg`);
      pin.style.setProperty("--split", pose.split.toFixed(3));
      pin.style.setProperty("--copy", pose.copy.toFixed(3));
      pin.style.setProperty("--fade", pose.opacity.toFixed(3));
    };

    const paint = () => {
      frame = 0;
      if (isPhone) {
        apply(stagePose(0.5));
        return;
      }
      const local = -section.getBoundingClientRect().top;
      const progress = stageProgress(local, count, WORK_STEP, reduce);
      apply(
        stagePose(progress.q, {
          kind: projects[progress.index]?.kind,
          last: progress.index === count - 1,
        }),
      );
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
  }, [count, projects]);

  if (!project) return null;

  const jump = (item) => {
    if (window.matchMedia("(max-width: 700px)").matches) {
      setIndex(item);
      return;
    }
    const section = sectionRef.current;
    if (!section) return;
    glideTo(section.getBoundingClientRect().top + window.scrollY + jumpOffset(item));
  };

  const seek = (at) => {
    if (typeof at === "string") {
      setWipe(at === "noisy" ? 100 : 0);
      return;
    }
    setTime(at);
    if (!video.current) return;
    video.current.currentTime = at;
    video.current.play().catch(() => {});
  };
  const side = wipe === 100 ? "noisy" : wipe === 0 ? "corrected" : null;
  const current = project.steps?.findLast(([, at]) => (typeof at === "string" ? at === side : time >= at))?.[0];

  const number = String(index + 1).padStart(2, "0");
  const of = String(count).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="work-software"
      className="al-work"
      data-only="software"
      data-work-stage="software"
      data-work-step={WORK_STEP}
      style={{ "--steps": count, "--step": `${WORK_STEP}px` }}
      aria-labelledby="work-software-title"
    >
      {projects.map((item, itemIndex) => (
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
      <div className="al-work-pin" ref={pinRef}>
        <div className="al-work-bar">
          <div className="al-work-jumps" role="group" aria-label="Featured projects">
            {projects.map((item, itemIndex) => (
              <button
                key={item.slug}
                type="button"
                className="al-work-jump"
                aria-current={itemIndex === index ? "true" : undefined}
                onClick={() => jump(itemIndex)}
              >
                <span>{String(itemIndex + 1).padStart(2, "0")}</span> {item.name}
              </button>
            ))}
          </div>
          <a className="al-work-all" href="#index" onClick={openIndex}>
            All {total} projects
          </a>
        </div>

        {projects.map((item, itemIndex) => (
          <div key={item.slug} className="al-work-device" data-on={itemIndex === index ? "" : undefined}>
            <Device project={item} live={!phone && itemIndex === index} player={player} />
          </div>
        ))}

        <div className="al-work-copy" data-place={index % 2 ? "right" : "left"}>
          <div className="al-work-fade">
            <p className="al-work-kicker">
              {number} / {of}
            </p>
            <h3 id="work-software-title" className="al-hd">
              {project.name}
            </h3>
            <p className="al-work-line">{project.line}</p>
            {project.steps && !phone ? (
              <div className="al-work-steps" role="group" aria-label={project.walkthrough ? "Walkthrough steps" : "Show one version"}>
                {project.steps.map(([label, at]) => (
                  <button key={label} type="button" aria-pressed={current === label} onClick={() => seek(at)}>
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
            {project.meta ? <p className="al-work-fields">{project.meta}</p> : null}
            <Link className="al-work-case" href={`/projects/${project.slug}`}>
              Open the case study
            </Link>
            {project.credit ? <p className="al-work-hold">{project.credit}</p> : null}
            {project.disclosure ? <p className="al-work-hold">{project.disclosure}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
