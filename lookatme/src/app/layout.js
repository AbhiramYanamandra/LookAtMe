import { Suspense } from "react";
import localFont from "next/font/local";
import { profile } from "@/content/profile";
import { siteUrl, siteUrlConfigured } from "@/lib/site";
import "./globals.css";
import "@/styles/home.css";
import "@/styles/projects.css";
import "@/styles/motion.css";
import "@/styles/story.css";
import "@/styles/work.css";
import "@/styles/wya.css";
import "@/styles/pages.css";
import "@/styles/theme.css";
import "@/styles/phone.css";
import { SIDE_BG, SIDE_KEY, resolveSide } from "@/lib/side";
import { getPublishedProjects } from "@/lib/projects";
import { spectrumOf } from "@/lib/spectrum";
import { SideSync } from "@/components/site/SideSwitch";
import { PageTransition } from "@/components/site/PageTransition";
import { RevealObserver } from "@/components/site/RevealObserver";
import { CaseStudyRouter } from "@/components/project/CaseStudyOpen";
import { StretchCursor } from "@/components/site/StretchCursor";
import { GlideScroll } from "@/components/site/GlideScroll";

// The approved design uses the bundled Geist, Geist Mono, and Pacifico files
// (see src/fonts/). Loading them locally avoids substitutions.
const geistSans = localFont({
  src: "../fonts/geist.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "../fonts/geist-mono.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const pacifico = localFont({
  src: "../fonts/pacifico.woff2",
  variable: "--font-pacifico",
  weight: "400",
  display: "swap",
});

const instrumentSerif = localFont({
  src: "../fonts/instrument-serif-italic.woff2",
  variable: "--font-instrument-serif",
  weight: "400",
  style: "italic",
  display: "swap",
});

export const metadata = {
  // metadataBase resolves relative Open Graph URLs. Set NEXT_PUBLIC_SITE_URL in
  // production; without it Next falls back to localhost (see README).
  ...(siteUrlConfigured ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: profile.siteTitle,
    template: `%s — ${profile.name}`,
  },
  description: profile.siteDescription,
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: profile.siteTitle,
    description: profile.siteDescription,
    images: [{ url: profile.portrait.src, alt: profile.portrait.alt }],
  },
};

// color-scheme follows the side, so styles/theme.css sets it.
export const viewport = {
  themeColor: SIDE_BG.software,
};

// Runs before any content is painted: marks that JavaScript is available
// (scroll reveals only hide content once this is set).
const bootstrap = `document.documentElement.classList.add('js');`;

// Also before paint, so a page never flashes the wrong side.
function sideScript() {
  const hardware = getPublishedProjects().filter((project) => spectrumOf(project) < 0.5).map((project) => project.slug);
  return `
(function(){
  var stored=null;
  try{stored=localStorage.getItem('${SIDE_KEY}');}catch(e){}
  var side=(${resolveSide})(stored,location.pathname,${JSON.stringify(hardware)});
  document.documentElement.dataset.side=side;
  var meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=${JSON.stringify(SIDE_BG)}[side];
})();`;
}

export default function RootLayout({ children, caseStudy }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${pacifico.variable} ${instrumentSerif.variable}`}
      // The bootstrap script adds classes before hydration; that is intended.
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
        <script dangerouslySetInnerHTML={{ __html: sideScript() }} />
        {children}
        {caseStudy}
        <CaseStudyRouter />
        <StretchCursor />
        <SideSync />
        <GlideScroll />
        <PageTransition />
        <Suspense fallback={null}>
          <RevealObserver />
        </Suspense>
      </body>
    </html>
  );
}
