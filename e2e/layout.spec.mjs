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
  for (const name of ["Announce", "Cheat sheet", "Schedule", "Ranks"]) {
    await tab(page, name);
    await check(name);
  }
  for (const name of ["Setup", "Teams", "Playoffs", "Stats", "Dad jokes"]) {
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

test("the cheat sheet fits the screen", async ({ page }) => {
  await openEvent(page);
  await tab(page, "Cheat sheet");
  for (const [part, text] of [["Scoring", "Pollinator 2: 7 tips"], ["Terms", "Nectar"], ["Field", null]]) {
    await page.getByRole("button", { name: part, exact: true }).click();
    if (text) await expect(page.getByText(text, { exact: true })).toBeAttached();
    else await expect(page.getByRole("img", { name: /BIOBUZZ field/ })).toBeVisible();
    const { scroll, client } = await page
      .locator("main")
      .evaluate((main) => ({ scroll: main.scrollWidth, client: main.clientWidth }));
    expect(scroll, `${part} is wider than the screen`).toBeLessThanOrEqual(client);
  }
  const heights = await page
    .locator(".m-tab")
    .evaluateAll((tabs) => tabs.map((each) => each.scrollHeight - each.clientHeight));
  expect(Math.max(...heights)).toBeLessThanOrEqual(0);
});

test("a dad joke fits the screen and keeps its place", async ({ page }) => {
  await openEvent(page);
  await more(page, "Dad jokes");
  const next = page.getByRole("button", { name: "Next joke" });
  const tabbar = await page.locator(".m-tabbar").boundingBox();
  const { y, height } = await next.boundingBox();
  expect(y + height).toBeLessThanOrEqual(tabbar.y);
  await next.click();
  await expect(page.locator(".m-joke-count")).toHaveText(/^2 of/);
  // The place is saved in the background, so give it a moment before leaving.
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.locator(".m-joke-count")).toHaveText(/^2 of/);
});

test("each alliance keeps its side everywhere", async ({ page }) => {
  await openEvent(page);
  const scores = page.locator(".m-score");
  const intro = await scores.innerText();
  await page.getByRole("button", { name: "Glance" }).click();
  await expect(page.locator(".m-tile")).toHaveCount(4);
  expect(await scores.innerText()).toBe(intro);
  await tab(page, "Schedule");
  await page.getByLabel("Qualification 1 score details").click();
  expect(await page.getByRole("dialog").locator(".m-score").innerText()).toBe(intro);
});

test("glance fits, opens a team, and focus clears the bars", async ({ page }) => {
  await openEvent(page);
  await page.getByRole("button", { name: "Glance" }).click();
  const tiles = page.locator(".m-tile");
  await expect(tiles).toHaveCount(4);
  const bottomOf = async (locator) => {
    const { y, height } = await locator.boundingBox();
    return y + height;
  };
  const lowestTile = async () => Math.max(...(await Promise.all((await tiles.all()).map(bottomOf))));
  const barTop = (await page.locator(".m-matchbar").boundingBox()).y;
  await expect.poll(lowestTile).toBeLessThanOrEqual(barTop);

  await page.getByRole("button", { name: /8400/ }).click();
  await expect(page.locator(".m-tile--open")).toContainText("Perfect Paradox");
  await expect.poll(lowestTile).toBeLessThanOrEqual(barTop);

  await page.getByRole("button", { name: "Focus mode" }).click();
  await expect(page.locator(".m-tabbar")).toBeHidden();
  await expect(page.locator(".m-matchbar")).toBeHidden();
  await expect.poll(lowestTile).toBeGreaterThan(barTop);
  expect(await lowestTile()).toBeLessThanOrEqual(page.viewportSize().height);

  await page.getByRole("button", { name: "Show all teams" }).click();
  await expect(page.locator(".m-tile--open")).toHaveCount(0);
  await page.getByRole("button", { name: "Focus mode" }).click();
  await page.getByRole("button", { name: "Next match" }).click();
  await expect(tiles.filter({ hasText: "25976" })).toBeVisible();

  // The view is remembered, focus is not.
  await page.getByRole("button", { name: "Focus mode" }).click();
  await page.reload();
  await expect(page.locator(".m-tabbar")).toBeVisible();
  await expect(tiles.first()).toBeVisible({ timeout: 30_000 });
});

test("intro cards use the whole width, one below the other", async ({ page }) => {
  await openEvent(page);
  const screen = await page.locator("main").evaluate((main) => main.clientWidth);
  const boxes = await page.locator(".m-team").evaluateAll((cards) =>
    cards.map((card) => card.getBoundingClientRect()).map(({ top, bottom, width }) => ({ top, bottom, width }))
  );
  expect(boxes).toHaveLength(4);
  boxes.forEach(({ top, width }, index) => {
    expect(width).toBeGreaterThan(screen * 0.9);
    if (index > 0) expect(top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
  });
});

test("no page scrolls sideways or hides its main action", async ({ page }) => {
  await openEvent(page);
  const main = page.locator("main");
  const fits = async (name) => {
    const extra = await main.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(extra, `${name} is wider than the screen`).toBeLessThanOrEqual(0);
  };

  await more(page, "Setup");
  await fits("Setup");
  await page.locator("summary", { hasText: "Screens and matches" }).click();
  await fits("Setup, screens and matches");
  await page.getByRole("link", { name: "Start announcing" }).click();
  await expect(page.locator(".m-matchbar")).toBeVisible();

  await more(page, "Playoffs");
  await expect(page.getByRole("heading", { name: "Upper bracket, round 1" })).toBeVisible();
  await expect(page.locator(".m-seed")).toHaveCount(6);
  await fits("Playoffs");
  await page.getByRole("button", { name: "Bracket", exact: true }).click();
  await expect(page.locator(".gatool-playoff-bracket")).toBeVisible();

  await more(page, "Stats");
  await expect(page.locator(".m-record")).toHaveCount(2);
  await fits("Stats");
});

test("the score breakdown and the foul lookup fit", async ({ page }) => {
  await openEvent(page);
  const dialog = page.getByRole("dialog");
  const fits = () => dialog.locator(".modal-body").evaluate((body) => body.scrollWidth - body.clientWidth);

  await tab(page, "Schedule");
  await page.getByLabel("Qualification 27 score details").click();
  await expect(dialog.getByRole("region", { name: "Teleop" })).toContainText("643 tips");
  await expect(dialog.locator(".m-score-side").first()).toContainText("44");
  expect(await fits()).toBeLessThanOrEqual(0);
  await dialog.getByRole("button", { name: "Close" }).click();

  await tab(page, "Announce");
  await page.getByRole("button", { name: "Look up a foul" }).click();
  await page.getByLabel("Search rules").fill("pin");
  await dialog.locator("summary").click();
  await expect(dialog).toContainText("more than 3 seconds");
  expect(await fits()).toBeLessThanOrEqual(0);
});

test("laptop pages lead to announce on a phone", async ({ page }) => {
  await openEvent(page);
  await page.goto("/playbyplay");
  await expect(page).toHaveURL(/announce/);
});

test("a page opens at the top, and where it was left the second time", async ({ page }) => {
  await openEvent(page);
  const scrollTop = () => page.locator("main").evaluate((main) => main.scrollTop);
  await tab(page, "Schedule");
  await expect(page.locator(".m-match-row").last()).toBeAttached();
  await page.locator("main").evaluate((main) => main.scrollTo(0, 900));
  await page.waitForTimeout(200);
  await tab(page, "Ranks");
  await expect(page.locator(".m-ranks li").first()).toBeInViewport();
  expect(await scrollTop()).toBe(0);
  await tab(page, "Schedule");
  await expect.poll(scrollTop).toBe(900);
});
