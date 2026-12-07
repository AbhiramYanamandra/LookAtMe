import Image from "next/image";
import { models } from "@/content/models";
import { formatProjectDate } from "@/lib/format";
import { HOG_IMAGES, INTERVAL, VERSIONS } from "@/lib/hog-data";
import { FEATURED, tableOrder } from "@/lib/project-queries";
import { getPublishedProjects } from "@/lib/projects";
import { HardwareStage } from "./HardwareStage";
import { PhoneDeck } from "./PhoneDeck";

const FINAL = VERSIONS.find((version) => version.v === "v10");
const SAMPLE = HOG_IMAGES[0];

function drawnFor(project) {
  const credit = project.index.credit;
  if (project.team && credit) return `${credit}, ${project.team}`;
  return credit;
}

function coverShot(project) {
  if (!project.cover?.src) return [];
  return [{ src: project.cover.src, alt: project.cover.alt, label: null }];
}

/** Parts and measurements already published for these three projects. */
function plateFor(project) {
  if (project.slug === "macropad") {
    const layers = models[project.cover?.model]?.layers ?? [];
    const short = {
      switches: "Mechanical switches on a 3×3 matrix",
      top: "2 mm walls and a plate 5 mm above the board",
      oled: "128×32 display on I²C",
      encoder: "Five pins for the rotary encoder",
      pcb: "Two-layer board designed in KiCad",
      diodes: "One per key",
      xiao: "The controller, on the underside of the board",
      bottom: "M2 standoffs under the four mounting holes",
    };
    return {
      scale: "NOT TO SCALE",
      mat: true,
      note: "It is a CAD model, not a photograph of a finished unit.",
      rail: [
        {
          heading: "Key parts",
          rows: layers.map((layer) => ({ a: layer.label, b: short[layer.id] ?? layer.detail })),
        },
      ],
      shots: coverShot(project),
    };
  }
  if (project.slug === "redback-hud") {
    return {
      scale: "NOT TO SCALE",
      mat: true,
      note: "The redesign was a team effort, and only the earlier layouts appear in footage from the car.",
      rail: [
        {
          heading: "Firmware",
          rows: [
            { a: "MCU", b: "STM32 U-series" },
            { a: "Code", b: "C++ on FreeRTOS" },
            { a: "Bus", b: "CAN" },
            { a: "UI", b: "TouchGFX" },
          ],
        },
        {
          heading: "Limits",
          rows: [
            { a: "Accumulator", b: "above 55 °C" },
            { a: "Motor and coolant", b: "above 45 °C" },
            { a: "Inverter", b: "above 55 °C" },
          ],
        },
      ],
      shots: coverShot(project),
    };
  }
  return {
    scale: "NONE, DIAGRAM",
    mat: false,
    note: "Checked against the floating-point reference with the same signature, a maximum absolute difference of ~3.1 × 10⁻⁶.",
    rail: [
      {
        heading: "Measured on the board",
        rows: [
          { a: "10,000 images", b: "32.4 ms" },
          { a: "Throughput", b: "about 308,000 images per second" },
          FINAL ? { a: "Kernel vs ARM", b: `${FINAL.speedup}×` } : null,
          { a: "New image every", b: `${INTERVAL} cycles` },
          FINAL ? { a: "LUTs used", b: `${FINAL.lut}%` } : null,
        ].filter(Boolean),
      },
    ],
    shots: SAMPLE
      ? [
          { src: `/images/hog/${SAMPLE.idx}-raw.png`, alt: "CIFAR-10 benchmark image", label: "32×32 image" },
          {
            src: `/images/hog/${SAMPLE.idx}-mag.png`,
            alt: "Gradient magnitude of that CIFAR-10 image",
            label: "Gradient magnitude",
          },
        ]
      : [],
  };
}

export function WorkStageHardware() {
  const projects = getPublishedProjects();
  const ranked = [...tableOrder(projects, "hardware").lead, ...tableOrder(projects, "hardware").rest];
  const plates = FEATURED.hardware.flatMap((slug, index) => {
    const project = projects.find((item) => item.slug === slug);
    if (!project) return [];
    const place = ranked.findIndex((item) => item.slug === slug);
    return [
      {
        slug: project.slug,
        name: project.index.name,
        line: project.index.line,
        credit: project.index.credit,
        drawnFor: drawnFor(project),
        drawingNo: `LAM-${String((place < 0 ? index : place) + 1).padStart(2, "0")}`,
        issued: formatProjectDate(project.date),
        ...plateFor(project),
      },
    ];
  });

  const cards = plates.map((plate) => ({
    slug: plate.slug,
    name: plate.name,
    line: plate.line,
    credit: plate.credit,
    note: plate.note,
    visual: plate.shots.map((shot) =>
      plate.shots.length > 1 ? (
        <div key={shot.src} className="al-deck-pair">
          <Image src={shot.src} alt={shot.alt} fill sizes="50vw" className="al-hw-pixel" />
        </div>
      ) : (
        <Image key={shot.src} src={shot.src} alt={shot.alt} fill sizes="100vw" />
      ),
    ),
  }));
  return (
    <>
      <HardwareStage plates={plates} total={ranked.length} />
      <PhoneDeck side="hardware" cards={cards} />
    </>
  );
}
