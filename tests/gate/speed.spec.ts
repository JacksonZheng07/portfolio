import { expect, test } from "@playwright/test";
import { pages } from "../../lib/pages";

// Run on its own (npm run gate:speed): timings mean nothing while other tests share the CPU.
for (const { path } of pages) {
  test(`loads fast on a slow phone: ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      const w = window as unknown as { lcp: number; cls: number };
      w.lcp = w.cls = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (w.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { const s = e as PerformanceEntry & { value: number; hadRecentInput: boolean }; if (!s.hadRecentInput) w.cls += s.value; })).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path);
    await page.waitForTimeout(2500);
    const v = await page.evaluate(() => { const w = window as unknown as { lcp: number; cls: number }; return { lcp: Math.round(w.lcp), cls: w.cls }; });
    console.log(path, v);
    expect(v.lcp).toBeGreaterThan(0);
    expect(v.lcp).toBeLessThan(2500);
    expect(v.cls).toBeLessThan(0.1);
  });
}
