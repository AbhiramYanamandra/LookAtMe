import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CaseStudyArticle } from "@/components/project/CaseStudyArticle";
import { ReadingProgress } from "@/components/project/ReadingProgress";
import { getPublishedProject, getPublishedProjects } from "@/lib/projects";
import { profile } from "@/content/profile";

/**
 * Published slugs are prerendered. Unknown slugs (and drafts) still reach
 * the page and return 404 via notFound(); leaving dynamicParams at its
 * default also lets the dev server pick up newly published content.
 */
export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getPublishedProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: `${project.title} — ${profile.name}`,
      description: project.summary,
      images: project.cover ? [{ url: project.cover.src, alt: project.cover.alt }] : undefined,
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = getPublishedProject(slug);
  if (!project) notFound();

  return (
    <>
      <SiteHeader />
      <main>
        <ReadingProgress articleId="case-study" />
        <CaseStudyArticle
          project={project}
          back={
            <Link href="/projects" className="cs-back">
              All projects
            </Link>
          }
        />
      </main>
      <div className="pl-page">
        <SiteFooter />
      </div>
    </>
  );
}
