import { expect, test } from "@playwright/test";
import { event, mockApi, more, openEvent, tab } from "./event.mjs";

test("opens on FTC without asking for a program", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await expect(page.getByText("FTC Online")).toBeVisible();
  await expect(page.getByText(/BIOBUZZ/)).toBeVisible();
  await expect(page.getByText("Choose an event", { exact: true })).toBeVisible();
});

test("announces a match and moves to the next one", async ({ page }) => {
  await openEvent(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qualification 1");
  await expect(page.locator(".m-team-number")).toHaveText(["8400", "39315", "36546", "28285"]);

  const card = page.getByRole("article").first();
  await expect(card.getByRole("listitem")).toHaveCount(4);
  await card.getByRole("button", { name: /Show all \d+ awards/ }).click();
  expect(await card.getByRole("listitem").count()).toBeGreaterThan(4);

  await page.getByRole("button", { name: "Next match" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qualification 2");
  await expect(page.locator(".m-team-number").first()).toHaveText("25976");
});

test("fits all four robots on one play-by-play screen", async ({ page }) => {
  await openEvent(page);
  await more(page, "Play-by-play");
  await expect(page.locator(".m-robot")).toHaveCount(4);
  // Match 27 is late enough to have the extra "RP to climb" row.
  for (const match of ["1", "27"]) {
    await page.getByLabel("Jump to match").selectOption(match);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Qualification ${match}`);
    const lastRobot = await page.locator(".m-robot").last().boundingBox();
    const matchBar = await page.locator(".m-matchbar").boundingBox();
    expect.soft(lastRobot.y + lastRobot.height, `match ${match}`).toBeLessThanOrEqual(matchBar.y);
  }
});

test("jumps to a playoff match and shows alliances", async ({ page }) => {
  await openEvent(page);
  await page.getByLabel("Jump to match").selectOption(String(event.qual.schedule.length + 1));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Upper Bracket");
  await expect(page.locator(".m-team-alliance").first()).toContainText("Alliance");
  await expect(page.getByRole("option", { name: "Upper R1 M1, played" })).toBeAttached();
  await tab(page, "Schedule");
  const codes = page.locator(".m-line-when b");
  await expect(codes.last()).toHaveText("M10");
  expect((await codes.allInnerTexts()).slice(-9)).toEqual(["M3", "M3+1", "M4", "M5", "M6", "M7", "M8", "M9", "M10"]);
});

test("filters the schedule, opens scores, and jumps to announce", async ({ page }) => {
  await openEvent(page);
  await tab(page, "Schedule");
  await expect(page.getByLabel(/score details$/)).toHaveCount(event.qual.schedule.length + event.playoff.schedule.length);
  await page.getByLabel("Filter by team number").fill("5026");
  const played = event.qual.schedule.filter((match) => match.teams.some((team) => team.teamNumber === 5026));
  await expect(page.getByLabel(/^Qualification \d+ score details$/)).toHaveCount(played.length);
  await page.getByRole("button", { name: "Upcoming" }).click();
  await expect(page.getByText("No matches fit this filter")).toBeVisible();
  await page.getByRole("button", { name: "All" }).click();
  await page.getByLabel("Filter by team number").fill("");

  await page.getByLabel("Qualification 5 score details").click();
  await expect(page.getByText("Score Details for Qualification 5")).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();

  await page.getByLabel("Announce Qualification 12").click();
  await expect(page).toHaveURL(/announce/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qualification 12");
});

test("sorts ranks and searches teams", async ({ page }) => {
  await openEvent(page);
  await tab(page, "Ranks");
  const first = page.locator(".m-ranks li").first();
  await expect(first).toContainText("Tesla Coils");
  await page.getByLabel("Sort by").selectOption("teamNumber");
  await expect(first).toContainText("5026");
  await more(page, "Teams");
  await page.getByLabel("Search teams").fill("lindon");
  await expect(page.locator(".m-team-row").first()).toContainText("Lindon");
  await page.locator(".m-team-row summary").first().click();
  await expect(page.locator(".m-team-row dl").first()).toBeVisible();
});

test("shows an unplayed event as upcoming", async ({ page }) => {
  const unplayed = event.qual.schedule.map((match) => ({
    ...match, actualStartTime: null, postResultTime: null, scoreRedFinal: null, scoreBlueFinal: null, redWins: false, blueWins: false,
  }));
  await openEvent(page, {
    "2026/schedule/hybrid/USUTSAQ/qual": { schedule: unplayed },
    "2026/schedule/hybrid/USUTSAQ/playoff": { schedule: [] },
    "2026/scores/USUTSAQ/qual": { matchScores: [] },
    "2026/scores/USUTSAQ/playoff": { matchScores: [] },
  });
  await expect(page.locator(".m-match-status")).toHaveText("11:00 am, 20 min late");
  await expect(page.locator(".m-score")).toHaveCount(0);
  await tab(page, "Schedule");
  await page.getByRole("button", { name: "Upcoming" }).click();
  await expect(page.locator(".m-match-row")).toHaveCount(unplayed.length);
});

test("keeps the desktop tables on a laptop", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await mockApi(page);
  await page.goto("/");
  await expect(page.locator(".gatool-main-nav")).toBeVisible();
  await expect(page.locator(".m-tabbar")).toHaveCount(0);
  await context.close();
});
