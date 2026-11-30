import { Fragment } from "react";
import { formatProjectDate } from "@/lib/format";
import { statusLabel } from "./ProjectCard";

/** Quick facts: only the facts that are actually known are rendered. */
export function QuickFacts({ project }) {
  const facts = [
    project.outcome && { label: "Outcome", value: project.outcome },
    project.role && { label: "Role", value: project.role },
    project.team && { label: "Team", value: project.team },
    project.date && { label: "Date", value: formatProjectDate(project.date) },
    project.status && { label: "Status", value: statusLabel(project.status) },
    project.technologies.length > 0 && { label: "Built with", value: project.technologies.join(", ") },
  ].filter(Boolean);

  if (facts.length === 0) return null;

  return (
    <dl className="cs-facts" aria-label="Quick facts">
      {facts.map((fact) => (
        <Fragment key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
