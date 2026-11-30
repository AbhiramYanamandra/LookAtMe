import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ProjectTable } from "@/components/landing/ProjectTable";
import { profile } from "@/content/profile";

export const metadata = {
  title: "Projects",
  description: `Every published project by ${profile.name}.`,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProjectTable page />
      </main>
      <SiteFooter />
    </>
  );
}
