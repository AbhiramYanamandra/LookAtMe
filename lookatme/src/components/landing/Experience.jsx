"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { formatRoleSpan } from "@/lib/format";
import "@/styles/experience.css";

function Detail({ role }) {
  return (
    <>
      <p className="al-lede al-hd">{role.role}</p>
      <p className="al-small">
        {[role.organisation, role.location, formatRoleSpan(role)].filter(Boolean).join(", ")}
      </p>
      <p className="al-body">{role.summary}</p>
      {role.points.length > 0 && (
        <ul className="al-body al-role-points">
          {role.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}
      {role.technologies.length > 0 && <p className="al-small">{role.technologies.join(", ")}</p>}
      {role.hasStory && (
        <Link href={`/experience/${role.slug}`} className="al-role-more">Read the write-up</Link>
      )}
    </>
  );
}

/** A list of roles beside the full detail of the chosen one. */
export function Experience({ roles }) {
  const [chosen, setChosen] = useState(roles[0]?.slug);
  return (
    <div className="al-roles">
      <div role="group" aria-label="Roles" className="al-role-tabs">
        {roles.map((role) => (
          <Fragment key={role.slug}>
            <button type="button" aria-pressed={role.slug === chosen}
              onClick={() => setChosen(role.slug)}>
              <span className="al-hd">{role.organisation}</span>
              <span className="al-small">{formatRoleSpan(role)}</span>
            </button>
            {/* Phone only: the detail sits right under the role tapped. */}
            {role.slug === chosen && (
              <div className="al-role al-role-inline">
                <Detail role={role} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
      {/* Every role shares one cell, so choosing one never changes the height. */}
      <div className="al-role-stack">
        {roles.map((role) => (
          <div key={role.slug} className={role.slug === chosen ? "al-role is-chosen" : "al-role"}>
            <Detail role={role} />
          </div>
        ))}
      </div>
    </div>
  );
}
