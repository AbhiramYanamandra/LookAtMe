import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Hero } from "@/components/landing/Hero";
import { WarpArrival } from "@/components/landing/WarpArrival";
import { RacingLine } from "@/components/landing/RacingLine";
import { Praxis } from "@/components/landing/Praxis";
import { WorkStageSoftware } from "@/components/landing/WorkStageSoftware";
import { WorkStageHardware } from "@/components/landing/WorkStageHardware";
import { ProjectTable } from "@/components/landing/ProjectTable";
import { SkillsMarquee } from "@/components/landing/SkillsMarquee";
import { Background } from "@/components/landing/Background";
import { Contact } from "@/components/landing/Contact";

export default function HomePage() {
  return (
    <>
      <SiteHeader landing />
      <WarpArrival />
      <RacingLine />
      <main>
        <Hero />
        <Praxis />
        <div id="work">
          <WorkStageSoftware />
          <WorkStageHardware />
        </div>
        <ProjectTable />
        <SkillsMarquee />
        <Background />
        <Contact />
      </main>
      <SiteFooter landing />
    </>
  );
}
