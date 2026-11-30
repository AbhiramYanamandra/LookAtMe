/**
 * Personal profile information shared across the site.
 * Edit this file to change names, links, and the introduction copy.
 */
export const profile = {
  name: "Abhiram Yanamandra",
  firstName: "Abhiram",
  logo: "ay.",
  email: "ysabhiram@gmail.com",
  github: "https://github.com/AbhiramYanamandra",
  linkedin: "https://www.linkedin.com/in/abhiram-y-a803b7246/",
  resume: "/resume.pdf",
  portrait: {
    src: "/images/me.jpeg",
    alt: "Abhiram Yanamandra",
    width: 5120,
    height: 3412,
  },
  siteTitle: "Abhiram Yanamandra — software & hardware engineer",
  siteDescription:
    "Portfolio of Abhiram Yanamandra. Web applications, hardware, and digital systems — from circuits to interfaces.",
  hero: {
    line: "I find problems and work out how to fix them.",
    study: "Computer Engineering (Hons), UNSW",
  },
  // The period states completion only. WAM is left off: it invites a reader
  // to average a transcript instead of reading the work.
  education: {
    institution: "UNSW Sydney",
    degree: "Bachelor of Engineering (Honours)",
    major: "Computer Engineering",
    period: "Completed 2026",
    location: "Sydney",
    highlight: {
      label: "Honours thesis",
      value: "89 HD",
      detail: "High-precision photonic computing",
      href: "/projects/photonic-correction",
    },
    // Every course marked 80 or above, highest first. COMP3311 counts as
    // transfer credit at UNSW; the owner confirmed its mark. The honours thesis
    // (COMP4951/4952/4953, 89) is the highlight above and is not repeated here.
    courseworkLabel: "Marked 80 and above",
    coursework: [
      { code: "COMP3311", title: "Database Systems", mark: 92, grade: "HD" },
      { code: "COMP6080", title: "Web Front-End Programming", mark: 91, grade: "HD" },
      { code: "COMP1531", title: "Software Engineering Fundamentals", mark: 89, grade: "HD" },
      { code: "ELEC2133", title: "Analogue Electronics", mark: 85, grade: "HD" },
      { code: "DESN2000", title: "Engineering Design 2", mark: 84, grade: "DN" },
      { code: "DESN1000", title: "Engineering Design", mark: 81, grade: "DN" },
      { code: "COMP3121", title: "Algorithm Design and Analysis", mark: 80, grade: "DN" },
    ],
  },
  intro: {
    caption: "The person behind the projects.",
    label: "[ Hi, I’m Abhiram. ]",
    heading: "From circuits to interfaces.",
    // Rendered with the name in bold; keep the sentence structure.
    lead: "I build web applications, hardware, and digital systems. Curious about how things work, and what I can make with them.",
  },
  work: {
    label: "[ Selected engineering work ]",
    heading: "A few things I’ve built.",
    aside: ["Different fields.", "Shared curiosity."],
    discovery: "Find work in your field",
  },
  story: {
    label: "[ Selected work ]",
    heading: "Four things I’ve built.",
    hint: "Scroll. Then touch things.",
    // On phones the projects are a swipeable row of cards rather than a pinned scroll.
    cardsHint: "Swipe through. Tap one to open it.",
    model: {
      src: "/models/macropad.glb",
      alt: "3D model of the macropad in its enclosure: nine switches through the top plate, an OLED window and a pin header, with the PCB visible through the case",
      // Positions are in metres in the model's own space (centred on the board).
      hotspots: [
        { label: "SSD1306 OLED", position: "-0.00918m 0.0007m -0.02756m" },
        { label: "3×3 MX switch matrix", position: "-0.0001m 0.0059m 0.00699m" },
        { label: "5-pin header", position: "0.02142m 0.004m -0.02391m" },
        // On the underside of the board: flip the model over to see it.
        { label: "XIAO RP2040 (underside)", position: "-0.00034m -0.00919m -0.02915m", normal: "0m -1m 0m" },
      ],
    },
    chapters: [
      {
        slug: "macropad",
        kicker: "Hardware",
        headline: "A keyboard I designed, from schematic to board.",
        cta: "Explore the build",
        facts: [
          { value: "3×3", label: "mechanical switch matrix with a diode on every key" },
          { value: "RP2040", label: "XIAO controller driving an SSD1306 OLED over I²C" },
          { value: "Gerbers", label: "taken all the way to a manufacturable package" },
        ],
      },
      {
        slug: "wya",
        kicker: "Software",
        headline: "An RSVP app where “I’m in” actually means something.",
        cta: "Read the case study",
        facts: [
          { value: "No app", label: "needed to RSVP: invite links open in any browser" },
          { value: "72", label: "automated tests proving each guest sees only what they should" },
          { value: "$0", label: "if you show up. No-shows lose a small deposit (built next)" },
        ],
      },
      {
        slug: "redback-hud",
        kicker: "Embedded",
        headline: "The screen a Formula SAE driver reads at speed.",
        cta: "Try the display",
        facts: [
          { value: "CAN", label: "vehicle data read off the car’s bus by STM32 firmware on FreeRTOS" },
          { value: "5", label: "warnings, each with its own limit, that stack instead of replacing each other" },
          { value: "2", label: "screens: the engineer’s grid the car raced with, and a driver-first redesign" },
        ],
      },
      {
        slug: "photonic-correction",
        kicker: "Research · ML",
        headline: "Fixing noisy photonic maths in the numbers, not the hardware.",
        cta: "Read the thesis",
        facts: [
          { value: "95.5%", label: "mean absolute error reduction against the baseline (low-bit decomposed correction)" },
          { value: "11.24×", label: "ImageNet noise tolerance (AlexNet and ResNet18 average)" },
          { value: "6", label: "correction schemes compared under one noise model" },
        ],
      },
    ],
  },
  skills: {
    label: "[ Hardware, software and ML ]",
    heading: "Things I build with.",
  },
  footer: {
    invitation: "Let’s build something.",
  },
};
