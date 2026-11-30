import Link from "next/link";
import { getPublishedProjects } from "@/lib/projects";
import { tableOrder } from "@/lib/project-queries";
import { SIDES } from "@/lib/side";
import "@/styles/project-table.css";

const HEADINGS = {
  software: ["No.", "Project", "What it does", "Work"],
  hardware: ["Drawing no.", "Title", "Description", "Work"],
};

/**
 * Every project in one table: folded on the landing page, and the whole of
 * /projects (`page`). Both sides are rendered and CSS shows the current one,
 * so the order is right before hydration.
 */
export function ProjectTable({ page = false }) {
  const projects = getPublishedProjects();
  const title = `All ${projects.length} projects`;
  const body = (
    <>
      {SIDES.map((side) => {
        const { lead, rest } = tableOrder(projects, side);
        return (
          <div key={side} className="al-index-table" data-table={side} style={{ "--rows": projects.length }}>
            <div className="al-index-row al-index-head" aria-hidden="true">
              {HEADINGS[side].map((heading) => (
                <span key={heading}>{heading}</span>
              ))}
            </div>
            <ol>
              {[...lead, ...rest].map((project, i) => {
                const no = String(i + 1).padStart(2, "0");
                return (
                  <li key={project.slug} data-lead={i < lead.length ? "" : undefined}>
                    <Link href={`/projects/${project.slug}`} className="al-index-row">
                      <span className="al-index-no">{side === "software" ? no : `LAM-${no}`}</span>
                      <span className="al-index-name">{project.index.name}</span>
                      <span className="al-index-line">{project.index.line}</span>
                      <span className="al-index-work">{project.index.credit}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </>
  );

  if (page) {
    return (
      <div className="al-index al-index--page">
        <div className="al-index-inner">
          <h1 className="al-index-kicker">
            <span>{title}</span>
            <i aria-hidden="true" />
          </h1>
          {body}
        </div>
      </div>
    );
  }

  return (
    <section className="al-index" id="index" data-magnet="" aria-label={title}>
      <details className="al-index-inner">
        <summary className="al-index-kicker">
          <span>{title}</span>
          <i aria-hidden="true" />
          <b aria-hidden="true" />
        </summary>
        {body}
        <p className="al-index-more">
          <Link href="/projects">Open the projects page</Link>
        </p>
      </details>
    </section>
  );
}
