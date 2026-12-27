/** Draws the share images and prints the résumé PDF from the running site: npm run assets [base url] */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { ogName } from "../lib/meta";
import { pages } from "../lib/pages";

const base = process.argv[2] ?? "http://localhost:3100";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const first = (s: string) => {
  const one = s.split(/(?<=\.)\s/)[0];
  return one.length > 170 ? one.slice(0, one.lastIndexOf(" ", 165)).replace(/[,;:]$/, "") + "…" : one;
};

async function main() {
mkdirSync("public/og", { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// Borrow the site's own fonts by drawing inside one of its pages.
await tab.goto(`${base}/resume/`);
for (const p of pages) {
  const story = p.path === "/story/";
  const [bg, ink, hot] = story ? ["#ff7b26", "#141414", "#141414"] : ["#181817", "#f4efe6", "#ff713b"];
  await tab.evaluate(
    ([html, bg]) => {
      document.body.innerHTML = html;
      document.body.style.cssText = `margin:0;width:1200px;height:630px;overflow:hidden;background:${bg}`;
    },
    [
      `<div style="position:relative;box-sizing:border-box;width:1200px;height:630px;padding:72px 80px;color:${ink};font-family:var(--font-inter);display:flex;flex-direction:column">
        <div style="font-size:30px;font-weight:700;letter-spacing:-.02em">${p.title ? "Jackson Zheng" : "Software engineer"}</div>
        <div style="margin-top:auto;font-size:${(p.title || "Jackson Zheng").length > 11 ? 112 : 140}px;line-height:.95;font-weight:800;letter-spacing:-.055em">${esc(p.title || "Jackson Zheng")}<span style="color:${hot}">.</span></div>
        <div style="margin-top:28px;max-width:900px;font-size:31px;line-height:1.35;opacity:.82">${esc(first(p.description))}</div>
        <svg viewBox="0 0 64 64" style="position:absolute;right:76px;top:60px;width:120px"><path d="M31 6v36" stroke="${ink}" stroke-width="2.5"/><path d="M33 9c9 8 13 18 13 29H33z" fill="${ink}"/><path d="M29 14c-6 7-9 15-9 24h9z" fill="${hot}"/><path d="M8 44h48l-7 10H15z" fill="${ink}"/></svg>
      </div>`,
      bg,
    ],
  );
  await tab.screenshot({ path: `public/og/${ogName(p.path)}.png` });
}
await tab.goto(`${base}/resume/`, { waitUntil: "networkidle" });
await tab.emulateMedia({ media: "print" });
await tab.pdf({ path: "public/Jackson-Zheng-Resume.pdf", preferCSSPageSize: true, tagged: true });
// The same text beside the PDF, so the gate can tell when the PDF is out of date.
writeFileSync("content/resume.txt", (await tab.locator("article").first().innerText()).replace(/\s+/g, " ").trim() + "\n");
await browser.close();
console.log(`${pages.length} share images and the résumé PDF are up to date`);
}
void main();
