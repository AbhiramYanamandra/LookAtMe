import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CaseStudyBody, Figure, Gallery, SMALL_IMAGE, kindLabel } from "@/components/project/CaseStudyContent";
import { QuickFacts } from "@/components/project/QuickFacts";
import { ExplodedModel } from "@/components/project/ExplodedModel";
import { HudSim } from "@/components/project/HudSim";
import { models } from "@/content/models";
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

  const { cover } = project;
  const model = cover?.model ? models[cover.model] : null;
  // A live figure replaces the cover image on the page; the image stays the
  // poster for cards and link previews.
  const figures = { hud: <HudSim /> };
  const figure = cover?.figure ? figures[cover.figure] : null;

  return (
    <>
      <SiteHeader />
      <main>
        <ReadingProgress articleId="case-study" />
        <article id="case-study" className="cs-case">
          <header className="cs-left">
            <span className="cs-kicker">(Case study)</span>
            <h1 className="al-hd">{project.title}</h1>
            <p className="cs-summary">{project.summary}</p>
            <QuickFacts project={project} />
            <div className="cs-actions">
              <Link href="/projects" className="cs-back">
                All projects
              </Link>
              {project.links.map((link) => (
                <a
                  key={link.url}
                  className="cs-link"
                  href={link.url}
                  target={link.url.startsWith("/") ? undefined : "_blank"}
                  rel={link.url.startsWith("/") ? undefined : "noopener noreferrer"}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </header>

          <div className="cs-right">
            {cover && model && (
              <figure className="cs-cover cs-cover--model" data-reveal>
                <ExplodedModel src={cover.model} poster={cover.src} alt={model.alt} layers={model.layers} views={model.views} />
                <figcaption className="cs-figcaption">
                  <span>{cover.caption ?? cover.alt}</span>
                  <span className="al-mono">3D model</span>
                </figcaption>
              </figure>
            )}

            {cover && figure && (
              <figure className={`cs-cover cs-cover--${cover.figure}`} data-reveal>
                {figure}
                <figcaption className="cs-figcaption">
                  <span>{cover.caption ?? cover.alt}</span>
                  <span className="al-mono">Interactive</span>
                </figcaption>
              </figure>
            )}

            {cover && !model && !figure && (
              <figure className="cs-cover" data-reveal>
                <div className="cs-figure-frame">
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    width={cover.width}
                    height={cover.height}
                    sizes="(max-width: 900px) 100vw, 660px"
                    data-fit={cover.fit}
                    style={{ objectPosition: cover.position }}
                    unoptimized={cover.width < SMALL_IMAGE}
                    priority
                  />
                </div>
                <figcaption className="cs-figcaption">
                  <span>{cover.caption ?? cover.alt}</span>
                  {cover.kind && <span className="al-mono">{kindLabel(cover.kind)}</span>}
                </figcaption>
              </figure>
            )}

            <CaseStudyBody source={project.body} />
            {project.gallery.length > 0 && (
              <section aria-label="Supporting images" className="cs-body">
                <h2>Supporting images</h2>
                <Gallery>
                  {project.gallery.map((image) => (
                    <Figure
                      key={image.src}
                      src={image.src}
                      alt={image.alt}
                      caption={image.caption}
                      kind={image.kind}
                      width={image.width}
                      height={image.height}
                    />
                  ))}
                </Gallery>
              </section>
            )}
          </div>
        </article>
      </main>
      <div className="pl-page">
        <SiteFooter />
      </div>
    </>
  );
}
