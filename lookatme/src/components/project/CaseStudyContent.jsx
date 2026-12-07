import Image from "next/image";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import * as jsxRuntime from "react/jsx-runtime";
import * as jsxDevRuntime from "react/jsx-dev-runtime";
import { imageSize } from "image-size";
import fs from "node:fs";
import path from "node:path";
import { PUBLIC_DIR } from "@/lib/projects";
import { DetectionGrid } from "./DetectionGrid";
import { ConfusionMatrix } from "./ConfusionMatrix";
import { PipelineTrace } from "./PipelineTrace";
import { HogAnatomy } from "./HogAnatomy";
import { HogDataflow, HogVersions } from "./HogCharts";
import { WatchSim } from "./WatchSim";
import { HudSim } from "./HudSim";
import { Clip } from "./Clip";
import { LcdIconTable } from "./LcdIconTable";
import { I2sFrame } from "./I2sFrame";
import { ClapDetector } from "./ClapDetector";
import { ErdExplorer } from "./ErdExplorer";
import { BreedNormalisation } from "./BreedNormalisation";
import { SqlRunner } from "./SqlRunner";
import { WyaAccess } from "./WyaAccess";
import { AccessMatrix, DepositFees, EventThemeStrip } from "./WyaFigures";

const KIND_LABEL = {
  screenshot: "Screenshot",
  photo: "Photograph",
  render: "Render",
  diagram: "Diagram",
  illustration: "Illustration",
};

/**
 * Images narrower than this skip the optimiser. Its srcset offers them at
 * widths far above their own, so the browser reads them as high-density and
 * draws them at a fraction of their size; served as-is they keep it.
 */
export const SMALL_IMAGE = 1200;

export function kindLabel(kind) {
  return kind ? (KIND_LABEL[kind] ?? kind) : null;
}

function sizeOf(src) {
  const file = path.join(PUBLIC_DIR, src);
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file)) {
    throw new Error(`Case-study image "${src}" does not exist under public/`);
  }
  return imageSize(fs.readFileSync(file));
}

/**
 * <Figure src alt caption kind /> — an evidence image with an honest label
 * (screenshot, render, diagram, …) so illustrations are never mistaken for
 * implementation evidence.
 */
export function Figure({ src, alt, caption, kind, width, height }) {
  const size = width && height ? { width, height } : sizeOf(src);
  return (
    <figure className="cs-figure" data-reveal>
      <div className="cs-figure-frame">
        <Image src={src} alt={alt} width={size.width} height={size.height} sizes="(max-width: 900px) 100vw, 680px" unoptimized={size.width < SMALL_IMAGE} />
      </div>
      {(caption || kind) && (
        <figcaption className="cs-figcaption">
          <span>{caption}</span>
          {kind && <span className="al-mono">{kindLabel(kind)}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** <Note>…</Note> — a restrained callout for caveats and open items. */
export function Note({ children }) {
  return <aside className="cs-note">{children}</aside>;
}

/** <Gallery>{figures}</Gallery> — a responsive grid of <Figure>s. */
export function Gallery({ children }) {
  return <div className="cs-gallery">{children}</div>;
}

/** Headings are lowercased on the software side; the word "I" stays a capital. */
const keepI = (children) =>
  typeof children === "string"
    ? children.split(/\b(I)\b/).map((part, i) => (i % 2 ? <span key={i} className="al-keep-case">I</span> : part))
    : children;

// Headings, images, and diagrams reveal on scroll; paragraphs stay readable.
const components = {
  Figure,
  Clip,
  Note,
  Gallery,
  DetectionGrid,
  ConfusionMatrix,
  PipelineTrace,
  HogAnatomy,
  HogDataflow,
  HogVersions,
  WatchSim,
  HudSim,
  LcdIconTable,
  I2sFrame,
  ClapDetector,
  ErdExplorer,
  BreedNormalisation,
  SqlRunner,
  WyaAccess,
  AccessMatrix,
  EventThemeStrip,
  DepositFees,
  h2: ({ children, ...props }) => <h2 data-reveal {...props}>{keepI(children)}</h2>,
  h3: ({ children, ...props }) => <h3 data-reveal {...props}>{keepI(children)}</h3>,
};

const development = process.env.NODE_ENV !== "production";

/**
 * Compile and render a project's MDX body on the server. Frontmatter has
 * already been stripped by the loader, so only the body is compiled.
 */
export async function CaseStudyBody({ source }) {
  const { default: Content } = await evaluate(source, {
    ...(development ? jsxDevRuntime : jsxRuntime),
    development,
    remarkPlugins: [remarkGfm],
  });
  return (
    <div className="cs-body">
      <Content components={components} />
    </div>
  );
}
