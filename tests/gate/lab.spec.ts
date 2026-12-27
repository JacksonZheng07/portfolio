import { expect, test } from "@playwright/test";

test("load: the cache can be pulled and restored from the keyboard", async ({ page }) => {
  await page.goto("/lab/");
  const lab = page.locator("#load");
  await expect(lab.locator(".lab-verdict")).toContainText("Holding");
  await lab.getByRole("button", { name: "Turn the cache off" }).focus();
  await page.keyboard.press("Enter");
  await expect(lab.locator(".lab-verdict")).toContainText("Overloaded", { timeout: 12_000 });
  await page.keyboard.press("Enter");
  await expect(lab.locator(".lab-verdict")).toContainText("Holding", { timeout: 25_000 });
});

test("load: works as a still under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".lab-verdict")).toContainText("Holding");
  await page.getByRole("button", { name: "Turn the cache off" }).click();
  await expect(page.locator(".lab-verdict")).toContainText("Overloaded");
});

test("rooms: the optimal plan beats one at a time, and controls change it", async ({ page }) => {
  await page.goto("/lab/");
  const lab = page.locator("#rooms");
  const totals = async () => (await lab.locator(".lab-readouts dd").allInnerTexts()).slice(0, 2).map(Number);
  const [hand, best] = await totals();
  expect(best).toBeLessThan(hand);
  await lab.getByRole("button", { name: "Salon" }).press("Enter");
  await expect(lab.getByText("Cutting floor").first()).toBeVisible();
  await lab.getByRole("slider", { name: "Cutting floor size" }).focus();
  const before = await totals();
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowLeft");
  expect(await totals()).not.toEqual(before);
  await lab.getByRole("button", { name: "One at a time" }).press("Enter");
  await expect(lab.getByRole("button", { name: "One at a time" })).toHaveAttribute("aria-pressed", "true");
  const wet = lab.getByRole("checkbox", { name: "Storage" });
  await wet.press("Space");
  await expect(wet).toBeChecked();
});

test("language: runs, steps, and explains errors", async ({ page }) => {
  await page.goto("/lab/");
  const lab = page.locator("#language");
  await lab.getByRole("slider").focus();
  await page.keyboard.press("End");
  await expect(lab.locator("pre")).toContainText("6! is 720");
  await lab.getByRole("textbox").fill("x = 2 +\nprint(x)");
  await expect(lab.getByRole("status")).toContainText("Line 1: expected a value");
  await lab.getByRole("textbox").fill("print(2 ** 3 ** 2)");
  await lab.getByRole("button", { name: "Step", exact: true }).press("Enter");
  await expect(lab.locator("pre")).toHaveText("512");
  // Reaching the end must not drop keyboard focus.
  await expect(lab.getByRole("button", { name: "Step", exact: true })).toBeFocused();
  await lab.getByRole("button", { name: "Step back" }).press("Enter");
  await expect(lab.locator("pre")).toHaveText("");
  await lab.getByRole("button", { name: "Run" }).press("Enter");
  await expect(lab.locator("pre")).toHaveText("512");
});

test("command menu reaches the lab from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("lab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/lab\/$/);
});

test("language: hostile programs get an error, not a crash", async ({ page }) => {
  await page.goto("/lab/");
  const lab = page.locator("#language");
  for (const src of ["x = " + "(".repeat(20_000), "x = 1" + "+1".repeat(1000), "x = " + "-".repeat(20_000) + "1", "while True:\n    print('" + "a".repeat(4000) + "')"]) {
    await lab.getByRole("textbox").fill(src);
    if (await lab.getByRole("slider").isEnabled()) await lab.getByRole("slider").press("End");
    await expect(lab.getByRole("status")).toContainText(/^Line \d+: /);
  }
});

test("load: says it is falling behind while the queue grows, even with the cache on", async ({ page }) => {
  await page.goto("/lab/");
  const lab = page.locator("#load");
  await lab.getByRole("slider", { name: /Records/ }).press("Home");
  await expect(lab.locator(".lab-verdict")).toContainText(/Falling behind|Overloaded/, { timeout: 10_000 });
  await expect(lab.getByRole("status")).toContainText(/Falling behind|Overloaded/);
});

test("every lab control can be reached with Tab", async ({ page }) => {
  await page.goto("/lab/");
  const all = await page.locator(".lab-panel :is(button,input,textarea):not(:disabled)").evaluateAll((els) => {
    els.forEach((e, i) => e.setAttribute("data-tab", String(i)));
    (els[0] as HTMLElement).focus();
    return els.length;
  });
  const seen = new Set<string>();
  for (let i = 0; i < all + 12; i++) {
    const id = await page.evaluate(() => document.activeElement?.getAttribute("data-tab"));
    if (id) seen.add(id);
    await page.keyboard.press("Tab");
  }
  expect(seen.size).toBe(all);
});
