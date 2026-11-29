import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CaseStudyBody } from "@/components/project/CaseStudyContent";
import { ReadingProgress } from "@/components/project/ReadingProgress";
import { getPublishedExperience, getPublishedRole } from "@/lib/experience";
import { formatRoleSpan } from "@/lib/format";
import { profile } from "@/content/profile";

/** Only roles with a write-up get a page; a dated line has nothing to read. */
export function generateStaticParams() {
  return getPublishedExperience()
    .filter((role) => role.hasStory)
    .map((role) => ({ slug: role.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const role = getPublishedRole(slug);
  if (!role || !role.hasStory) return {};
  return {
    title: `${role.role} — ${role.organisation}`,
    description: role.summary,
    alternates: { canonical: `/experience/${role.slug}` },
    openGraph: {
      type: "article",
      title: `${role.organisation} — ${profile.name}`,
      description: role.summary,
    },
  };
}

export default async function ExperiencePage({ params }) {
  const { slug } = await params;
  const role = getPublishedRole(slug);
  if (!role || !role.hasStory) notFound();

  return (
    <>
      <SiteHeader />
      <main className="rp">
        <ReadingProgress articleId="experience-story" />
        <article id="experience-story" className="rp-grid">
          <header className="rp-side">
            <span className="rp-kicker">(Experience)</span>
            <h1 className="al-hd">{role.organisation}</h1>
            <p className="rp-summary">{role.summary}</p>
            <dl className="rp-facts">
              <dt>Role</dt>
              <dd>{role.role}</dd>
              <dt>When</dt>
              <dd>{formatRoleSpan(role)}</dd>
              {role.location && (
                <>
                  <dt>Location</dt>
                  <dd>{role.location}</dd>
                </>
              )}
              {role.technologies.length > 0 && (
                <>
                  <dt>Worked with</dt>
                  <dd>{role.technologies.join(", ")}</dd>
                </>
              )}
            </dl>
            <nav className="rp-links" aria-label="Where to go next">
              <Link href="/background#experience-heading" className="al-chip">Back to experience</Link>
              <Link href="/projects" className="al-chip">All projects</Link>
            </nav>
          </header>

          <div className="rp-body">
            <CaseStudyBody source={role.body} />
          </div>
        </article>
      </main>
      <div className="rp">
        <SiteFooter />
      </div>
    </>
  );
}
