import { existsSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";
import { ogName } from "../../lib/meta";
import { pages } from "../../lib/pages";

/** The checks behind docs/COMPLETE.md, run against the built site. */
const paths = pages.map((p) => p.path);

const scrollThrough = (page: Page) =>
  page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
    scrollTo({ top: 0, behavior: "instant" });
  });

/** What a reader can see, minus the live experiments and two things shown another way without scripts: the projects wheel (a list) and the first story chapter (a stacked comic). */
const visibleText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main :is(h1,h2,h3,p,li,a)")]
      .filter((e) => e.checkVisibility() && !e.closest(".lab-panel,.journey-stage,[data-arc],[data-arc-list],.arc-pane,[aria-hidden=true]"))
      .map((e) => e.textContent!.replace(/\s+/g, " ").trim()),
  );

/** Text a reader should see but can't, because it or an ancestor is transparent. The wheel fades its far titles on purpose. */
const hiddenText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main :is(h1,h2,h3,p,li,dt,dd,a)")]
      .filter((el) => {
        const e = el as HTMLElement;
        if (!e.textContent?.trim() || !e.checkVisibility() || e.closest("[data-arc],[data-arc-list],.arc-pane,[aria-hidden=true],[data-ruler]")) return false;
        for (let n: Element | null = e; n; n = n.parentElement) if (Number(getComputedStyle(n).opacity) < 0.1) return true;
        return false;
      })
      .map((e) => e.textContent!.trim().slice(0, 60)),
  );

for (const path of paths) {
  test.describe(path, () => {
    for (const width of [360, 768, 1440]) {
      test(`fits and stays quiet at ${width}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
        await page.setViewportSize({ width, height: 850 });
        await page.goto(path);
        await scrollThrough(page);
        // The clip on <html> hides overflow from users, so look for anything readable that ends past the edge.
        const spill = await page.evaluate(() => {
          const w = document.documentElement.clientWidth;
          const out = [...document.querySelectorAll("main :is(h1,h2,h3,p,a,button,dd,input)")].filter((e) => {
            if (!e.checkVisibility() || e.closest("[aria-hidden=true],.overflow-x-auto,[data-arc],[data-arc-list],.journey-stage")) return false;
            const r = e.getBoundingClientRect();
            return r.width > 0 && (r.right > w + 1 || r.left < -1);
          });
          return [document.documentElement.scrollWidth - w, ...out.map((e) => e.textContent!.slice(0, 50))];
        });
        expect(spill).toEqual([0]);
        expect(errors).toEqual([]);
      });
    }

    test("is accessible and readable", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      // axe skips lone symbols, so check the "Ctrl" shortcut hint that non-Mac visitors see instead of "⌘".
      await page.addInitScript(() => Object.defineProperty(navigator, "platform", { get: () => "Win32" }));
      await page.goto(path);
      await scrollThrough(page);
      // The projects wheel fades titles as they turn away; every one is also a plain link in the list above it.
      const { violations } = await new AxeBuilder({ page }).exclude("[data-arc-list]").analyze();
      const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join(" | ")} (${v.nodes.length})`)).toEqual([]);
      // Text inside an SVG shrinks with the drawing, so measure it as drawn, at phone width.
      await page.setViewportSize({ width: 390, height: 844 });
      const tiny = await page.evaluate(() =>
        [...document.querySelectorAll("body *")]
          .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && !e.closest("script,style,noscript,title,desc") && e.checkVisibility())
          .map((e) => ({ e, px: parseFloat(getComputedStyle(e).fontSize) * (e instanceof SVGGraphicsElement ? (e.getScreenCTM()?.a ?? 1) : 1) }))
          .filter(({ px }) => px < 10.95)
          .map(({ e, px }) => `${px.toFixed(1)}px ${e.textContent!.trim().slice(0, 40)}`),
      );
      expect(tiny).toEqual([]);
      expect(await hiddenText(page)).toEqual([]);
    });

    test("reads without JavaScript", async ({ browser, page: scripted }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.locator("h1").first()).toBeVisible();
      // The hero's entrance is a CSS animation, so give it a moment to finish.
      await expect.poll(() => hiddenText(page)).toEqual([]);
      await scripted.goto(path);
      await scrollThrough(scripted);
      const plain = new Set(await visibleText(page));
      expect((await visibleText(scripted)).filter((t) => !plain.has(t))).toEqual([]);
      await context.close();
    });

    test("can be found and shared", async ({ page }) => {
      await page.goto(path);
      const meta = await page.evaluate(() => {
        const get = (s: string, a = "content") => document.querySelector(s)?.getAttribute(a) ?? "";
        return {
          title: document.title, description: get("meta[name=description]"), canonical: get("link[rel=canonical]", "href"),
          image: get('meta[property="og:image"]'), h1: document.querySelectorAll("h1").length,
        };
      });
      expect(meta.title).toContain("Jackson Zheng");
      expect(meta.description.length).toBeGreaterThan(60);
      expect(new URL(meta.canonical).pathname).toBe(path);
      expect(meta.image).toContain(`/og/${ogName(path)}.png`);
      expect(meta.h1).toBe(1);
      const png = readFileSync(`out/og/${ogName(path)}.png`);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(readFileSync("out/sitemap.xml", "utf8")).toContain(`<loc>${meta.canonical}</loc>`);
      if (path === "/" || path.startsWith("/projects/") && path !== "/projects/") {
        const data = JSON.parse(await page.locator('script[type="application/ld+json"]').first().innerText());
        expect(data["@context"]).toBe("https://schema.org");
        expect(data.name).toBeTruthy();
      }
    });
  });
}

test("titles and descriptions are unique", () => {
  expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
  expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
});

test("no broken links or anchors", async ({ page, request }) => {
  const ids = new Map<string, Set<string>>();
  const links = new Set<string>();
  for (const path of paths) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    const got = await page.evaluate(() => ({
      ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      links: [...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map((a) => a.href),
    }));
    ids.set(path, new Set(got.ids));
    got.links.forEach((l) => links.add(l));
  }
  const bad: string[] = [];
  const outside: string[] = [];
  for (const link of links) {
    if (link.startsWith("mailto:")) continue;
    const u = new URL(link);
    if (u.hostname !== "127.0.0.1") outside.push(link);
    else if (!existsSync(`out${u.pathname}${u.pathname.endsWith("/") ? "index.html" : ""}`)) bad.push(link);
    else if (u.hash && !ids.get(u.pathname)?.has(decodeURIComponent(u.hash.slice(1)))) bad.push(link);
  }
  await Promise.all(
    [...new Set(outside.map((l) => l.split("#")[0]))].map(async (l) => {
      // LinkedIn answers every robot with 999. Anything else has three tries to answer properly.
      if (new URL(l).hostname.endsWith("linkedin.com")) return;
      let got = "no answer";
      for (let i = 0; i < 3; i++) {
        const r = await request.get(l, { timeout: 12_000 }).catch(() => null);
        if (r?.ok()) return;
        if (r) got = String(r.status());
      }
      bad.push(`${got} ${l}`);
    }),
  );
  expect(bad).toEqual([]);
});

test("robots.txt points at the sitemap", () => {
  expect(readFileSync("out/robots.txt", "utf8")).toMatch(/Sitemap: https:\/\/\S+\/sitemap\.xml/);
});

test("the résumé PDF is one page, matches the web page and holds no phone number", async ({ page }) => {
  const pdf = readFileSync("out/Jackson-Zheng-Resume.pdf").toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  await page.goto("/resume/");
  const text = (await page.locator("article").first().innerText()).replace(/\s+/g, " ").trim();
  // npm run assets writes this text and the PDF together, so a mismatch means the PDF is stale.
  expect(readFileSync("content/resume.txt", "utf8").trim()).toBe(text);
  expect(text).not.toMatch(/\(\d{3}\)|\d{3}-\d{4}/);
});
