import type { Metadata, Viewport } from "next";
import Campus from "@/components/voyage/Campus";
import { CaptainsLog, Epilogue } from "@/components/voyage/Closing";
import Experience from "@/components/voyage/Experience";
import Motion from "@/components/voyage/Motion";
import Journey from "@/components/voyage/Journey";
import { Prologue } from "@/components/voyage/Opening";
import VoyageProgress from "@/components/voyage/VoyageProgress";
import { SITE_URL, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "My story",
  description: `${site.description} His portfolio, told as a scroll-driven graphic novel: growing up in New York, moving to Boston for Northeastern, and Dealwire.`,
  alternates: { canonical: "/story/" },
};

export const viewport: Viewport = { themeColor: "#FF7B26", colorScheme: "light" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: `${SITE_URL}/story/`,
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Northeastern University" },
};

export default function Home() {
  return (
    <div className="voyage overflow-x-clip">
      <a href="#campus" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-14 focus:z-50 focus:bg-v-ink focus:px-3 focus:py-2 focus:text-v-off">
        Skip the story to education and experience
      </a>
      <VoyageProgress />
      <main className="relative">
        <Prologue />
        <Journey />
        <Campus />
        <Experience />
        <CaptainsLog />
        <Epilogue />
      </main>
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    </div>
  );
}
