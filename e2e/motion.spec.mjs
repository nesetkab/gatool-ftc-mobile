import { expect, test } from "@playwright/test";
import { openEvent, tab } from "./event.mjs";

const running = (page) =>
  page.evaluate(() => [...new Set(document.getAnimations().map((each) => each.animationName).filter(Boolean))]);
// Drawings loop on purpose. Everything else has to finish.
const looping = /^m-(hive-tip|spill|leave|park|push|point|chug|smoke|blink)$/;
const settled = (page) =>
  expect.poll(async () => (await running(page)).filter((name) => !looping.test(name))).toEqual([]);

test.describe("with motion on", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("things move, and then sit where they belong", async ({ page }) => {
    await openEvent(page);
    await page.getByRole("button", { name: "Glance" }).click();
    await settled(page);
    const box = (selector) => page.locator(selector).first().boundingBox();
    const [tile, bar] = [await box(".m-tile"), await box(".m-matchbar")];
    await page.getByRole("button", { name: "Next match" }).click();
    await expect.poll(() => running(page)).toContain("m-turn");
    expect(await box(".m-matchbar")).toEqual(bar);
    await settled(page);
    expect(await box(".m-tile")).toEqual(tile);

    await tab(page, "Cheat sheet");
    await expect.poll(() => running(page)).toContain("m-hive-tip");
    await settled(page);
    const wide = await page.locator("main").evaluate((main) => main.scrollWidth - main.clientWidth);
    expect(wide).toBeLessThanOrEqual(0);
  });
});

test("nothing moves when the phone says so", async ({ page }) => {
  await openEvent(page);
  await tab(page, "Cheat sheet");
  await expect(page.getByText("Raised cell")).toBeVisible();
  expect(await running(page)).toEqual([]);
});
