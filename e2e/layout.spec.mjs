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
