import { notFound } from "next/navigation";
import { CaseStudyArticle } from "@/components/project/CaseStudyArticle";
import { CaseStudyBack, CaseStudyOverlay } from "@/components/project/CaseStudyOpen";
import { getPublishedProject } from "@/lib/projects";

export { generateMetadata, generateStaticParams } from "../../../projects/[slug]/page.js";

export default async function OpenCaseStudy({ params }) {
  const { slug } = await params;
  const project = getPublishedProject(slug);
  if (!project) notFound();

  return (
    <CaseStudyOverlay slug={project.slug} title={project.title}>
      <CaseStudyArticle project={project} back={<CaseStudyBack />} />
    </CaseStudyOverlay>
  );
}
