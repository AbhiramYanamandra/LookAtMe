import { fieldLabel } from "@/content/fields";
import { FEATURED, tableOrder } from "@/lib/project-queries";
import { getPublishedProjects } from "@/lib/projects";
import { SoftwareStage } from "./SoftwareStage";

const KIND = {
  wya: "phone",
  "photonic-correction": "figure",
  presto: "browser",
};

/** Mockup label for the thesis figure. The figure itself is the real simulation. */
const SIMULATION = "Error figure from the simulation";

export function WorkStageSoftware() {
  const projects = getPublishedProjects();
  const featured = FEATURED.software.flatMap((slug) => {
    const project = projects.find((item) => item.slug === slug);
    if (!project) return [];
    return [
      {
        slug: project.slug,
        name: project.index.name,
        line: project.index.line,
        credit: project.index.credit,
        meta: project.fields.map((id) => fieldLabel(id)).join(", "),
        kind: KIND[slug] ?? null,
        disclosure: slug === "photonic-correction" ? SIMULATION : null,
        cover: project.cover
          ? {
              src: project.cover.src,
              alt: project.cover.alt,
              width: project.cover.width,
              height: project.cover.height,
            }
          : null,
      },
    ];
  });

  const { lead, rest } = tableOrder(projects, "software");
  return <SoftwareStage projects={featured} total={lead.length + rest.length} />;
}
