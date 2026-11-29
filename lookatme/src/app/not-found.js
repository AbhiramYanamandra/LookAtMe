import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="rp nf-page">
        <h1 className="al-hd">Lost?</h1>
        <p>That page doesn’t exist — or the project you’re after isn’t published yet.</p>
        <nav className="rp-links" aria-label="Where to go next">
          <Link href="/" className="al-chip">Home</Link>
          <Link href="/projects" className="al-chip">All projects</Link>
        </nav>
      </main>
      <div className="rp">
        <SiteFooter />
      </div>
    </>
  );
}
