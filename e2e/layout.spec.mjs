import { expect, test } from "@playwright/test";
import { more, openEvent, tab } from "./event.mjs";

test("no page scrolls sideways and the bars stay easy to tap", async ({ page }) => {
  await openEvent(page);
  const check = async (name) => {
    const { scroll, client } = await page
      .locator("main")
      .evaluate((main) => ({ scroll: main.scrollWidth, client: main.clientWidth }));
    expect.soft(scroll, `${name} is wider than the screen`).toBeLessThanOrEqual(client);
  };
  for (const name of ["Announce", "Play", "Schedule", "Ranks"]) {
    await tab(page, name);
    await check(name);
  }
  for (const name of ["Setup", "Teams", "Playoffs", "Awards", "Stats", "Cheat sheet", "Emcee numbers"]) {
    await more(page, name);
    await check(name);
  }
  await tab(page, "Announce");
  for (const target of await page.locator(".m-tab, .m-matchbar button").all()) {
    const { width, height } = await target.boundingBox();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(37);
  }
});

test("the match bar is centered", async ({ page }) => {
  await openEvent(page);
  const middle = async (selector) => {
    const { x, y, width, height } = await page.locator(selector).boundingBox();
    return [x + width / 2, y + height / 2];
  };
  const pairs = [
    [".m-matchbar-pick", ".m-matchbar"],
    [".m-matchbar-label", ".m-matchbar-pick"],
    [".m-matchbar-step >> nth=0 >> svg", ".m-matchbar-step >> nth=0"],
    [".m-matchbar-step--next svg", ".m-matchbar-step--next"],
  ];
  for (const [inner, outer] of pairs) {
    const [a, b] = [await middle(inner), await middle(outer)];
    expect.soft(Math.abs(a[0] - b[0]), `${inner} sideways`).toBeLessThanOrEqual(1);
    expect.soft(Math.abs(a[1] - b[1]), `${inner} up and down`).toBeLessThanOrEqual(1);
  }
});
