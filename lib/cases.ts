import demos from "@/content/demos.json";

/*
 * Every case on the site. Edit copy here; nothing else needs touching.
 * `shot` is a real screenshot of the live product in public/shots, when there is one.
 */

export type Tag = { value: string; label: string };

export type Case = {
  slug: string;
  number: string;
  project: string;
  kind: string;
  year: string;
  summary: string;
  shot?: string;
  tags: Tag[];
  stack: string[];
  repo?: string;
  live?: string;
};

export const cases: Case[] = [
  {
    slug: "hermit",
    number: "00",
    project: "Hermit · HackPrinceton",
    kind: "AI space search",
    year: "2026",
    summary:
      "Finds the commercial space already built for a business by joining CoStar records, Matterport scans and Vexcel aerials, then shows what's left to do.",
    tags: [
      { value: "3", label: "evidence sources joined" },
      { value: "186", label: "of my commits in 2 days" },
      { value: "≤25", label: "agent tool calls per search" },
    ],
    stack: ["TypeScript", "Next.js", "Gemini", "SQLite", "Postgres"],
    repo: "https://github.com/audreynge/Hermit",
    live: demos.hermit,
    shot: "/shots/hermit.webp",
  },
  {
    slug: "dealwire",
    number: "01",
    project: "Dealwire",
    kind: "Software Engineering Intern",
    year: "2026 — Now",
    summary:
      "Backend and infrastructure for a commercial real-estate platform: the Gmail sync pipeline, the property data layer, and the MCP server teams build their AI workflows on.",
    tags: [
      { value: "16,500+", label: "sync failures resolved" },
      { value: "200+", label: "production MCP tools" },
      { value: "40×", label: "faster property lookups" },
      { value: "10m → 40s", label: "CI runtime" },
    ],
    stack: ["TypeScript", "PostgreSQL", "Redis", "MCP", "Docker"],
  },
  {
    slug: "pystruct",
    number: "02",
    project: "PyStruct",
    kind: "Language runtime",
    year: "2026",
    summary:
      "A Python-inspired language written in TypeScript, from tokenizer to evaluator, with a browser IDE that shows the AST, each execution step and the variable table as code runs.",
    tags: [
      { value: "49,000+", label: "randomized assertions" },
      { value: "49", label: "invariants under test" },
      { value: "15+", label: "typed AST node kinds" },
    ],
    stack: ["TypeScript", "Next.js", "React"],
    repo: "https://github.com/JacksonZheng07/PyStruct",
    live: demos.pystruct,
    shot: "/shots/pystruct.webp",
  },
  {
    slug: "l3",
    number: "03",
    project: "L3 · MIT Bitcoin Hackathon, 3rd",
    kind: "Risk engine + wallet",
    year: "2026",
    summary:
      "Liquidity Load Layer: a risk engine that scores Cashu mints on eleven signals and an app that rebalances funds across them over Lightning. Built in two days, placed third.",
    tags: [
      { value: "11", label: "risk signals per mint" },
      { value: "3M+", label: "labeled addresses" },
      { value: "<100ms", label: "allocation decisions" },
      { value: "3rd", label: "MIT Bitcoin Hackathon" },
    ],
    stack: ["TypeScript", "Python", "Express", "React Native", "Lightning"],
    repo: "https://github.com/JacksonZheng07/L3",
    live: demos.l3,
    shot: "/shots/l3.webp",
  },
  {
    slug: "skyprint",
    number: "04",
    project: "SkyPrint",
    kind: "Climate-tech product",
    year: "2026",
    summary:
      "Flight comparison that scores routes on CO2 and contrail impact, with the hard numbers taken out of model output and computed from aircraft data.",
    tags: [
      { value: "CO2 + contrails", label: "scored per route" },
      { value: "0", label: "numbers left to the model" },
    ],
    stack: ["TypeScript", "Next.js", "Python", "FastAPI"],
    repo: "https://github.com/JacksonZheng07/SkyPrint",
    live: demos.skyprint,
    shot: "/shots/skyprint.webp",
  },
  {
    slug: "aftercare",
    number: "05",
    project: "AfterCare · VitalHack",
    kind: "Healthcare prototype",
    year: "2026",
    summary:
      "Post-operative recovery tracking across three roles, built in a single day: a patient check-in app, a surgeon triage portal and an admin console.",
    tags: [
      { value: "3", label: "roles shipped" },
      { value: "1 day", label: "start to demo" },
    ],
    stack: ["TypeScript", "Next.js", "React"],
    repo: "https://github.com/JacksonZheng07/AfterCare",
    live: demos.aftercare,
    shot: "/shots/aftercare.webp",
  },
  {
    slug: "impact-trails",
    number: "06",
    project: "Impact Trails · HackBeanPot, 1st",
    kind: "Team lead",
    year: "2026",
    summary:
      "A gamified volunteering platform that turns community-reported issues into personalized volunteer quests. Led a five-person team to first place.",
    tags: [
      { value: "1st", label: "HackBeanPot 2026" },
      { value: "5", label: "engineers led" },
    ],
    stack: ["TypeScript", "Next.js", "Supabase", "PostgreSQL"],
  },
];

export type ColdCase = { project: string; year: string; summary: string; stack: string[]; repo: string };

export const coldCases: ColdCase[] = [
  {
    project: "EmptyNEU",
    year: "2025",
    summary: "Northeastern study-space finder. I built the study page and its time logic, profile and course persistence, and the login fixes.",
    stack: ["TypeScript", "Next.js", "Supabase"],
    repo: "https://github.com/Oasis-NEU/f25-group-17",
  },
  {
    project: "Sprouted",
    year: "2026",
    summary: "Community-garden platform. I wrote the seed data and personas, persona-specific pages, and moved seeding into the Docker boot.",
    stack: ["Python", "Flask", "MySQL", "Docker"],
    repo: "https://github.com/zachwaffle4/cs3200-sprouted",
  },
];
