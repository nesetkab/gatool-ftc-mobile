// Writes docs/screenshots. Run with: npm run screenshots
import { test } from "@playwright/test";
import { more, openEvent, tab } from "./event.mjs";

const save = async (page, name) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `docs/screenshots/${name}.png` });
};

for (const colorScheme of ["light", "dark"]) {
  test(colorScheme, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openEvent(page);
    await save(page, `${colorScheme}-announce`);
    await page.getByLabel("Jump to match").selectOption("27");
    await page.getByRole("button", { name: "Glance" }).click();
    await page.waitForTimeout(300);
    await save(page, `${colorScheme}-glance`);
    await page.getByRole("button", { name: /33748/ }).click();
    await page.waitForTimeout(300);
    await save(page, `${colorScheme}-glance-open`);
    await page.getByRole("button", { name: "Show all teams" }).click();
    await page.getByRole("button", { name: "Focus mode" }).click();
    await page.waitForTimeout(300);
    await save(page, `${colorScheme}-focus`);
    await page.getByRole("button", { name: "Focus mode" }).click();
    await tab(page, "Play");
    await save(page, `${colorScheme}-play-by-play`);
    await tab(page, "Schedule");
    await save(page, `${colorScheme}-schedule`);
    await tab(page, "Ranks");
    await save(page, `${colorScheme}-ranks`);
    if (colorScheme === "dark") return;
    await page.getByRole("button", { name: "More", exact: true }).click();
    await page.waitForTimeout(500);
    await save(page, "light-more");
    await page.getByRole("dialog").getByRole("link", { name: "Teams" }).click();
    await save(page, "light-teams");
    await more(page, "Playoffs");
    await save(page, "light-playoffs");
    await tab(page, "Play");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator("main").evaluate((main) => main.scrollTo(0, 0));
    await save(page, "light-landscape");
  });
}
