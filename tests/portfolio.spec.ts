import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".ascii-canvas")).toHaveAttribute("width", /\d+/);
  await page.evaluate(() => document.fonts.ready);
});

test("theme persists and the contact links match the profile", async ({ page }) => {
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('a[href="https://www.linkedin.com/in/fardanufa"]')).toHaveCount(2);
  await page.evaluate(() => {
    navigator.clipboard.writeText = async text => { document.body.dataset.copied = text; };
  });
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  await expect(page.locator("body")).toHaveAttribute("data-copied", "fardanufibri25@gmail.com");
});

test("the mouse wheel glides instead of jumping", async ({ page }) => {
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("pausing the marquee keeps focus when scrolled out of view", async ({ page }) => {
  const control = page.getByRole("button", { name: /technology marquee/ });
  await control.click();
  await expect(control).toHaveText("Resume");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(control).not.toBeInViewport();
  await expect(control).toBeFocused();
  await control.press("Enter");
  await expect(control).toHaveText("Pause");
});

test("wheel can pause, reveal on Enter and return automatically", async ({ page }) => {
  const wheel = page.locator(".ascii-screen");
  const pause = page.locator(".wheel-toggle");
  await pause.click();
  const canvas = page.locator("canvas");
  expect(await canvas.screenshot()).toEqual(await canvas.screenshot());
  await pause.click();
  await expect(wheel).toHaveAccessibleName(/adapt.*Mahoraga/i);
  await wheel.press("Enter");
  await expect(wheel).toHaveAttribute("data-active", "true");
  await expect(wheel).not.toHaveAttribute("data-active", "true", { timeout: 8000 });
});

test.describe("touch and reduced motion", () => {
  test.use({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

  test("native scrolling stays on touch screens and reduced motion", async ({ page }) => {
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
  });

  test("the static reveal stays between the heading, nav and project link", async ({ page }) => {
    const wheel = page.locator(".ascii-screen");
    await expect(page.locator(".stack-marquee-logo:visible")).toHaveCount(10);
    const loaded = page.waitForResponse("**/mahoraga-frames.webp");
    await wheel.tap();
    expect((await loaded).ok()).toBe(true);
    await expect(wheel).toHaveAccessibleName(/Return/);
    for (const [width, height] of [[320, 568], [390, 844], [760, 900], [768, 1024], [844, 390], [1366, 810], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const c = rect("canvas"), intro = rect(".hero-intro");
        return document.documentElement.scrollWidth <= innerWidth &&
          c.top >= rect(".nav").bottom && c.bottom <= rect(".hero-meta").top &&
          (c.left >= intro.right || c.top >= intro.bottom);
      })).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(wheel).toHaveAccessibleName(/adapt/i);
  });

  test("the interaction hint disappears if the portrait cannot load", async ({ page }) => {
    await page.route("**/mahoraga-frames.webp", route => route.abort());
    const wheel = page.locator(".ascii-screen");
    await wheel.tap();
    await expect(wheel).toBeDisabled();
    await expect(page.locator(".adapt-hint")).toBeHidden();
  });

  test("pinch and drag preserve the next tap on Close", async ({ page }) => {
    const preview = page.locator(".project-preview > button").first();
    await preview.tap();
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", ...xs: number[]) =>
      session.send("Input.dispatchTouchEvent", { type, touchPoints: xs.map((x, id) => ({ x, y: 410, id })) });
    await touch("touchStart", 145, 245);
    await touch("touchMove", 95, 295);
    await touch("touchEnd");
    const view = page.locator("dialog[open] .viewer-image");
    expect(await view.evaluate(el => el.scrollWidth)).toBeGreaterThan(700);
    const start = await view.evaluate(el => el.scrollLeft);
    await touch("touchStart", 240);
    await touch("touchMove", 150);
    await touch("touchEnd");
    expect(await view.evaluate(el => el.scrollLeft)).toBeGreaterThan(start);
    await page.getByRole("button", { name: "Close" }).tap();
    await expect(preview).toBeFocused();
  });

  test("all screenshots open larger, zoom, reset and return focus", async ({ page }) => {
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1366, 810], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      const previews = page.locator(".project-preview > button");
      await expect(previews).toHaveCount(4);
      for (const preview of await previews.all()) {
        const initial = await preview.evaluate(el => el.clientWidth);
        await preview.tap();
        const dialog = page.getByRole("dialog");
        const image = dialog.locator("img");
        await image.evaluate((img: HTMLImageElement) => img.decode());
        const expanded = await image.evaluate(img => img.clientWidth);
        expect(expanded).toBeGreaterThan(initial);
        await dialog.getByRole("button", { name: "Zoom in" }).tap();
        expect(await image.evaluate(img => img.clientWidth)).toBeGreaterThan(expanded);
        await dialog.getByRole("button", { name: "Reset zoom" }).tap();
        expect(await image.evaluate(img => img.clientWidth)).toBe(expanded);
        await page.keyboard.press("Escape");
        await expect(preview).toBeFocused();
      }
    }
  });
});
