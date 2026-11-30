import Image from "next/image";
import { CaseStudyBody, Figure, Gallery, SMALL_IMAGE, kindLabel } from "@/components/project/CaseStudyContent";
import { QuickFacts } from "@/components/project/QuickFacts";
import { ExplodedModel } from "@/components/project/ExplodedModel";
import { HudSim } from "@/components/project/HudSim";
import { models } from "@/content/models";

/**
 * The two-column case study. `back` is "All projects" on a direct visit
 * and "Back to the lap" when the study is open over the page.
 */
export function CaseStudyArticle({ project, back }) {
  const { cover } = project;
  const model = cover?.model ? models[cover.model] : null;
  // A live figure replaces the cover image on the page; the image stays the
  // poster for cards and link previews.
  const figures = { hud: <HudSim /> };
  const figure = cover?.figure ? figures[cover.figure] : null;

  return (
    <article id="case-study" className="cs-case">
      <header className="cs-left">
        <span className="cs-kicker">(Case study)</span>
        <h1 className="al-hd">{project.title}</h1>
        <p className="cs-summary">{project.summary}</p>
        <QuickFacts project={project} />
        <div className="cs-actions">
          {back}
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
  );
}
