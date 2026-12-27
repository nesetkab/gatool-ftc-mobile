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

  // FIRST sends this award name with tags in it.
  const tagged = page.getByRole("article").filter({ hasText: "16028" });
  await tagged.getByRole("button", { name: /Show all \d+ awards/ }).click();
  await expect(tagged).toContainText("FIRST® Leadership Award");
  await expect(tagged).not.toContainText("<");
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

test("a team number always comes with a name", async ({ page }) => {
  await openEvent(page);
  const records = page.locator("main .m-record");
  await expect(records.filter({ hasText: "This event" })).toContainText("no penalty points");
  await expect(records.filter({ hasText: "400" })).toContainText("380 from penalties");
  // The world record belongs to teams that are not here.
  await expect(page.locator(".m-names-team", { hasText: "25631" })).toContainText("Proxima Nova");
  // Names from other events can come a moment later.
  const named = (rows) => expect(async () => {
    const texts = await rows.allInnerTexts();
    expect(texts.length).toBeGreaterThan(3);
    for (const text of texts) expect(text).toMatch(/^\d+\s+\S/);
  }).toPass({ timeout: 10_000 });
  await named(page.locator(".m-names-team"));
  await page.getByRole("button", { name: "Announce Card" }).click();
  await page.getByRole("button", { name: "Yellow Card", exact: true }).click();
  await page.locator(".modal .m-foul").first().click();
  await named(page.locator(".foulRecipientChoices button"));
  await page.getByRole("button", { name: /^8400/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("dialog")).toContainText("Team 8400 Perfect Paradox is receiving a Yellow card");
  await page.getByRole("button", { name: "Close Fouls" }).click();
  await tab(page, "Schedule");
  await named(page.locator(".m-line-teams > span"));
  await page.getByLabel("Qualification 27 score details").click();
  await named(page.locator(".m-breakdown-teams .m-names-team"));
  await page.getByRole("button", { name: "Close" }).click();
  await more(page, "Playoffs");
  await named(page.locator(".m-line-teams > span"));
  await page.getByRole("button", { name: "Bracket", exact: true }).click();
  await named(page.locator(".m-bracket .m-line-teams > span"));
  await more(page, "Stats");
  await named(page.locator(".m-names-team"));
});

test("picks an alliance partner by name", async ({ page }) => {
  await openEvent(page, {
    [`2026/schedule/hybrid/${event.code}/playoff`]: { schedule: [] },
    [`2026/alliances/${event.code}`]: { alliances: [], count: 0 },
    [`2026/scores/${event.code}/playoff`]: { matchScores: [] },
  });
  await more(page, "Alliance selection");
  const teams = page.locator(".availableTeam");
  await expect(teams.first()).toContainText("Perfect Paradox");
  await teams.filter({ hasText: "Koalafied" }).click();
  // Twice: the app asks to confirm.
  await page.getByRole("button", { name: /Gratefully Accept/ }).click();
  await page.getByRole("button", { name: /Accept/ }).last().click();
  await expect(page.locator(".alliance").first()).toContainText("Koalafied");
  await expect(teams.filter({ hasText: "Koalafied" })).toHaveCount(0);
  expect(await page.locator("main").evaluate((main) => main.scrollWidth - main.clientWidth)).toBeLessThanOrEqual(0);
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
  await expect(page.getByRole("dialog").getByRole("heading", { level: 1 })).toHaveText("Qualification 5");
  await page.getByRole("button", { name: "Close" }).click();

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

test("hold the screen, let go, and the match clock runs", async ({ page, browserName }) => {
  await openEvent(page);
  await page.getByRole("button", { name: "Glance" }).click();
  const tile = page.getByRole("button", { name: /8400/ });
  await expect(tile).toBeVisible();
  const box = await tile.boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];

  // Chrome can send a real finger. WebKit only has a mouse here.
  let down = async () => { await page.mouse.move(x, y); await page.mouse.down(); };
  let up = () => page.mouse.up();
  if (browserName === "chromium") {
    const finger = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => finger.send("Input.dispatchTouchEvent", { type, touchPoints });
    down = () => touch("touchStart", [{ x, y }]);
    up = async () => {
      // It drifts while the announcer counts down.
      for (const drift of [5, 20, 45]) await touch("touchMove", [{ x: x - drift, y: y + drift }]);
      await touch("touchEnd", []);
    };
  }
  await down();
  await expect(page.getByText("Let go to start", { exact: true })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
  await up();
  await expect(page.getByText("Let go to start", { exact: true })).toBeHidden();
  const clock = page.getByRole("timer");
  await expect(clock).toHaveText(/^2:(30|2\d)$/);
  await expect(page.locator(".m-tile--open")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Qualification 1");

  await page.clock.fastForward(31_000);
  await expect(clock).toHaveText(/^0:0[1-7]$/);
  await page.clock.fastForward(10_000);
  await expect(clock).toHaveText(/^1:5\d$/);

  // It keeps going on other tabs and after a reload.
  await tab(page, "Cheat sheet");
  await expect(page.getByRole("link", { name: /^Teleop 1:/ })).toBeVisible();
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByRole("link", { name: /^Teleop 1:/ }).click();
  await expect(clock).toHaveText(/^1:[45]\d$/, { timeout: 30_000 });
});
