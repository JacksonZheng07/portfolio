import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/ui";
import { projectBySlug } from "@/lib/projects";
import { site } from "@/lib/site";
import "./home-redesign.css";

const hermit = projectBySlug("hermit")!;
const pystruct = projectBySlug("pystruct")!;

const metrics = [
  { value: "40×", title: "FASTER LOOKUPS", detail: "Property-data layer" },
  { value: "176", title: "DAY BACKLOG CLEARED", detail: "16,500+ Gmail sync failures" },
  { value: "40s", title: "CI RUNTIME", detail: "Down from 10 minutes" },
];

const journey = [
  { step: "01", status: "NOW", company: "Dealwire", title: "Software Engineering Intern", location: "Since May 2026 · Backend & infrastructure" },
  { step: "02", status: "INCOMING · SPRING 2027", company: "Klaviyo", title: "Software Engineering Co-op", location: "Boston, Massachusetts" },
  { step: "03", status: "INCOMING · SUMMER 2027", company: "IBM", title: "AI Software Engineer Intern", location: "IBM Z Atlas · Poughkeepsie, New York" },
];

export default function Home() {
  return (
    <div className="pro-home">
      <section className="pro-hero pro-width" aria-labelledby="pro-title">
        <div className="pro-hero-copy">
          <div className="pro-eyebrow"><span className="pro-eyebrow-line" /> JACKSON ZHENG <span className="pro-eyebrow-divider">/</span> SOFTWARE ENGINEER</div>
          <h1 id="pro-title">Building the<br/><span className="pro-title-serif">systems</span><br/>behind it all<span className="pro-period">.</span></h1>
          <p className="pro-hero-lead">I make backend systems faster, more reliable, and easier to build on.</p>
          <p className="pro-hero-support">Computer Science at Northeastern. Currently engineering production infrastructure at Dealwire, with Klaviyo and IBM ahead.</p>
          <div className="pro-actions">
            <Link className="pro-button pro-button-primary" href="#selected-work">Explore the work <Arrow /></Link>
            <Link className="pro-button pro-button-secondary" href="/story/">The story behind it <Arrow /></Link>
          </div>
          <div className="pro-hero-meta"><span className="pro-meta-dot" /> AVAILABLE TO CONNECT <span className="pro-meta-slash">/</span> BOSTON, MA</div>
        </div>
        <div className="pro-hero-visual" role="img" aria-label="Abstract illustration of a connected backend system">
          <div className="pro-visual-top"><span>FIELD NOTES / 001</span><span>BACKEND ENGINEERING</span></div>
          <div className="pro-visual-ring pro-ring-one"/><div className="pro-visual-ring pro-ring-two"/>
          <div className="pro-visual-compass"><span>N</span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 L60 45 95 50 60 55 50 95 40 55 5 50 40 45Z" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M50 14 50 86M14 50H86" stroke="currentColor" strokeWidth=".8" opacity=".3"/></svg></div>
          <div className="pro-signal"><span className="pro-signal-kicker">ONE SYSTEM, MANY MOVING PARTS</span><strong>Make it work.<br/><em>Make it last.</em></strong><span className="pro-signal-index">01 — 03</span></div>
          <div className="pro-node pro-node-a"><span>01</span> INGEST</div><div className="pro-node pro-node-b"><span>02</span> PROCESS</div><div className="pro-node pro-node-c"><span>03</span> SERVE</div>
          <svg className="pro-network" viewBox="0 0 600 500" fill="none" aria-hidden="true"><path d="M90 320 C160 260 200 350 290 280 S425 235 510 320" stroke="#ff6a32" strokeWidth="2" strokeDasharray="5 9"/><circle cx="90" cy="320" r="5" fill="#ff6a32"/><circle cx="290" cy="280" r="5" fill="#ff6a32"/><circle cx="510" cy="320" r="5" fill="#ff6a32"/></svg>
          <div className="pro-visual-bottom"><span>40× faster lookups</span><span>NEW YORK — BOSTON</span></div>
        </div>
      </section>

      <section className="pro-credibility" aria-label="Engineering outcomes"><div className="pro-width pro-credibility-inner">
        <p className="pro-credibility-heading">PROOF IN THE<br/>PRODUCTION DETAILS.</p>
        {metrics.map((m) => <div className="pro-stat" key={m.title}><strong>{m.value}</strong><span>{m.title}</span><small>{m.detail}</small></div>)}
      </div></section>

      <section id="selected-work" className="pro-section pro-width" aria-labelledby="work-title">
        <header className="pro-section-header"><div><p className="pro-kicker"><span>01</span> / SELECTED WORK</p><h2 id="work-title">Engineering, <em>in practice.</em></h2></div><div className="pro-section-aside"><p>Projects with real decisions, technical depth, and measurable outcomes. Start here if you only have a minute.</p><Link href="/projects/">All projects <Arrow /></Link></div></header>
        <div className="pro-work-layout">
          <Link href="/experience/" className="pro-project pro-project-primary" aria-label="Read about Dealwire production engineering experience">
            <div className="pro-project-image pro-data-system">
              <div className="pro-system-label">PLATFORM / DATA OPERATIONS</div>
              <div className="pro-diagram"><div><b>01</b><span>SYNC</span><small>Gmail & records</small></div><i/><div><b>02</b><span>TRANSFORM</span><small>Canonical model</small></div><i/><div><b>03</b><span>SERVE</span><small>Redis & APIs</small></div></div>
              <div className="pro-data-caption">RELIABILITY / SPEED / OPERABILITY</div>
            </div>
            <div className="pro-project-details"><div className="pro-project-line"><span>FEATURED / PRODUCTION ENGINEERING</span><span className="pro-project-arrow">↗</span></div><h3>Dealwire<span className="pro-period">.</span></h3><p>Improving the pipelines and infrastructure behind a commercial real-estate platform.</p><div className="pro-project-pills"><span>40× faster lookups</span><span>16,500+ sync failures resolved</span><span>10m → 40s CI</span></div></div>
          </Link>
          <div className="pro-project-stack">
            <Link className="pro-project pro-project-secondary" href={`/projects/${pystruct.slug}/`}>
              <div className="pro-project-screen"><Image src={pystruct.shot ?? "/shots/pystruct.webp"} alt="Screenshot of the PyStruct browser IDE" width={1050} height={700} sizes="(min-width: 900px) 42vw, 90vw"/></div>
              <div className="pro-small-project-copy"><div><p>LANGUAGE SYSTEMS / TESTING</p><h3>PyStruct <span>↗</span></h3><small>An interpreter and visual IDE, tested with 49,000+ randomized assertions.</small></div></div>
            </Link>
            <Link className="pro-project pro-project-secondary" href={`/projects/${hermit.slug}/`}>
              <div className="pro-project-screen pro-project-screen-light"><Image src={hermit.shot ?? "/shots/hermit.webp"} alt="Screenshot of the Hermit product" width={1050} height={700} sizes="(min-width: 900px) 42vw, 90vw"/></div>
              <div className="pro-small-project-copy"><div><p>SEARCH / FULL-STACK PRODUCT</p><h3>Hermit <span>↗</span></h3><small>Matching commercial spaces through multiple sources of evidence.</small></div></div>
            </Link>
          </div>
        </div>
      </section>

      <section className="pro-journey" aria-labelledby="journey-title"><div className="pro-width pro-journey-layout"><div><p className="pro-kicker"><span>02</span> / THE ROUTE</p><h2 id="journey-title">Where I&apos;ve been.<br/><em>Where I&apos;m going.</em></h2><p>Each stop is a new set of engineering problems to solve. The work comes before the title.</p><Link href="/experience/" className="pro-text-link">Explore my experience <Arrow /></Link></div><ol className="pro-journey-list">{journey.map((item) => <li key={item.step}><span className="pro-journey-number">{item.step}</span><div><span className="pro-journey-status">{item.status}</span><h3>{item.company}</h3><p>{item.title} <span>· {item.location}</span></p></div></li>)}</ol></div></section>

      <section className="pro-story-entry pro-width" aria-labelledby="story-title"><div className="pro-story-shell"><div className="pro-story-image"><Image src="/redesign/story/nyc-boston-panorama.webp" alt="Ink illustration of a journey from New York to Boston" width={1648} height={920} sizes="(min-width: 900px) 50vw, 100vw" /></div><div className="pro-story-copy"><p className="pro-kicker"><span>03</span> / THE OTHER SIDE</p><h2 id="story-title">Not everything<br/>fits on a <em>résumé.</em></h2><p>A different experience lives behind this door. From the Lower East Side to Boston, the story of how I got here—told as an illustrated, scroll-driven voyage.</p><Link href="/story/" className="pro-story-button">Enter the story <span>↗</span></Link><span className="pro-story-caption">THE FULL GRAPHIC NOVEL · A DIFFERENT WORLD</span></div></div></section>

      <section className="pro-outro pro-width" aria-labelledby="outro-title"><p className="pro-kicker"><span>04</span> / KEEP IN TOUCH</p><div className="pro-outro-row"><h2 id="outro-title">Have something<br/><em>hard to build?</em></h2><div><p>I&apos;m most interested in infrastructure, systems, and problems where the details matter.</p><a className="pro-button pro-button-primary" href={`mailto:${site.email}`}>Let&apos;s talk <Arrow /></a></div></div></section>
    </div>
  );
}
