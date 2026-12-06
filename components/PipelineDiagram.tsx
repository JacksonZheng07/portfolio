// Dealwire is private, so instead of a screenshot this draws the system it describes.
const nodes = [
  { id: "gmail", x: 40, y: 92, w: 150, label: "Gmail API", note: "176-day backlog" },
  { id: "sync", x: 262, y: 92, w: 168, label: "Sync worker", note: "16,500 failures → 0" },
  { id: "pg", x: 502, y: 92, w: 156, label: "PostgreSQL", note: "200K+ property records" },
  { id: "mcp", x: 730, y: 92, w: 150, label: "MCP server", note: "200+ production tools" },
  { id: "redis", x: 502, y: 232, w: 156, label: "Redis", note: "40× faster lookups", below: true },
  { id: "ai", x: 730, y: 232, w: 150, label: "AI workflows", note: "100K+ requests a day", below: true },
];

const flows = ["M190 118 H262", "M430 118 H502", "M658 118 H730", "M580 144 V232", "M805 144 V232"];

export default function PipelineDiagram() {
  return (
    <svg viewBox="0 0 920 330" role="img" aria-label="Dealwire's data flow: Gmail API to a sync worker, into PostgreSQL with a Redis cache, served through an MCP server to AI workflows." className="block w-full min-w-[640px]">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#e5e5e3" />
        </pattern>
      </defs>
      <rect width="920" height="330" fill="url(#dots)" />
      {flows.map((d, i) => (
        <g key={d}>
          <path id={`flow-${i}`} d={d} stroke="#d4d4d2" strokeWidth="1.25" fill="none" />
          <circle className="flow-dot" r="3" fill="#ff5a1f">
            <animateMotion dur={`${1.6 + i * 0.25}s`} repeatCount="indefinite" begin={`${i * 0.4}s`}>
              <mpath href={`#flow-${i}`} />
            </animateMotion>
          </circle>
        </g>
      ))}
      {nodes.map((n) => (
        <g key={n.id}>
          <rect x={n.x} y={n.y} width={n.w} height="52" rx="10" fill="#fff" stroke="#e2e2e0" />
          <text x={n.x + n.w / 2} y={n.y + 31} textAnchor="middle" fontSize="14" fontWeight="500" fill="#171717" fontFamily="var(--font-inter), sans-serif">
            {n.label}
          </text>
          <text x={n.x + n.w / 2} y={n.below ? n.y + 80 : n.y - 16} textAnchor="middle" fontSize="11.5" fill="#6f6f6f" fontFamily="var(--font-geist-mono), monospace">
            {n.note}
          </text>
        </g>
      ))}
    </svg>
  );
}
