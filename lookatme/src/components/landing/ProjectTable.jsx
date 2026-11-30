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
 * Each side's projects in one table: folded on the landing page, and the
 * whole of /projects (`page`). Both sides are rendered and CSS shows the
 * current one, so the order is right before hydration.
 */
export function ProjectTable({ page = false }) {
  const projects = getPublishedProjects();
  const tables = SIDES.map((side) => {
    const { lead, rest } = tableOrder(projects, side);
    return { side, lead: lead.length, rows: [...lead, ...rest] };
  });
  const title = (side) => `All ${tables.find((table) => table.side === side).rows.length} projects`;
  const body = (
    <>
      {tables.map(({ side, lead, rows }) => {
        return (
          <div key={side} className="al-index-table" data-table={side} style={{ "--rows": rows.length }}>
            <div className="al-index-row al-index-head" aria-hidden="true">
              {HEADINGS[side].map((heading) => (
                <span key={heading}>{heading}</span>
              ))}
            </div>
            <ol>
              {rows.map((project, i) => {
                const no = String(i + 1).padStart(2, "0");
                return (
                  <li key={project.slug} data-lead={i < lead ? "" : undefined}>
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
            {SIDES.map((side) => (
              <span key={side} data-table={side}>{title(side)}</span>
            ))}
            <i aria-hidden="true" />
          </h1>
          {body}
        </div>
      </div>
    );
  }

  return (
    <section className="al-index" id="index" data-magnet="" aria-label="Projects">
      <details className="al-index-inner">
        <summary className="al-index-kicker">
          {SIDES.map((side) => (
            <span key={side} data-table={side}>{title(side)}</span>
          ))}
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
