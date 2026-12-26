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
    const tile = await page.getByRole("button", { name: /33748/ }).boundingBox();
    await page.mouse.move(tile.x + 60, tile.y + 60);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await save(page, `${colorScheme}-hold`);
    await page.mouse.up();
    await page.clock.fastForward(100_000);
    await page.waitForTimeout(1200);
    await save(page, `${colorScheme}-timer`);
    await page.getByRole("button", { name: "Stop the timer" }).click();
    await page.getByRole("button", { name: "Stop the timer" }).click();
    await page.getByRole("button", { name: /33748/ }).click();
    await page.waitForTimeout(300);
    await save(page, `${colorScheme}-glance-open`);
    await page.getByRole("button", { name: "Show all teams" }).click();
    await page.getByRole("button", { name: "Focus mode" }).click();
    await page.waitForTimeout(300);
    await save(page, `${colorScheme}-focus`);
    await page.getByRole("button", { name: "Focus mode" }).click();
    await tab(page, "Schedule");
    await save(page, `${colorScheme}-schedule`);
    await page.getByLabel("Qualification 27 score details").click();
    await page.waitForTimeout(500);
    await save(page, `${colorScheme}-score`);
    await page.getByRole("button", { name: "Close" }).click();
    await page.waitForTimeout(400);
    await tab(page, "Ranks");
    await save(page, `${colorScheme}-ranks`);
    await tab(page, "Cheat sheet");
    await save(page, `${colorScheme}-cheat-sheet`);
    await page.getByRole("button", { name: "Fouls" }).click();
    await save(page, `${colorScheme}-fouls`);
    await page.getByRole("button", { name: "Terms" }).click();
    await save(page, `${colorScheme}-terms`);
    await page.getByRole("button", { name: "Field" }).click();
    await save(page, `${colorScheme}-field`);
    await more(page, "Dad jokes");
    await save(page, `${colorScheme}-dad-jokes`);
    if (colorScheme === "dark") return;
    await page.getByRole("button", { name: "More", exact: true }).click();
    await page.waitForTimeout(500);
    await save(page, "light-more");
    await page.getByRole("dialog").getByRole("link", { name: "Teams" }).click();
    await save(page, "light-teams");
    await more(page, "Playoffs");
    await save(page, "light-playoffs");
    await more(page, "Setup");
    await save(page, "light-setup");
    await more(page, "Stats");
    await save(page, "light-stats");
    await tab(page, "Announce");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator("main").evaluate((main) => main.scrollTo(0, 0));
    await save(page, "light-landscape");
  });
}
