import { readFileSync } from "node:fs";
import { expect } from "@playwright/test";

const event = JSON.parse(readFileSync(new URL("./fixtures/event.json", import.meta.url), "utf8"));
const { year, code } = event;

const answers = {
  [`${year}/events`]: event.events,
  [`${year}/teams`]: event.teams,
  [`${year}/rankings/${code}`]: event.rankings,
  [`${year}/alliances/${code}`]: event.alliances,
  [`${year}/schedule/hybrid/${code}/qual`]: event.qual,
  [`${year}/schedule/hybrid/${code}/playoff`]: event.playoff,
  [`${year}/scores/${code}/qual`]: event.qualScores,
  [`${year}/scores/${code}/playoff`]: event.playoffScores,
  [`${year}/ftcscout/events/${code}/quick-stats`]: event.quickStats,
  [`${year}/communityUpdates/${code}`]: event.updates,
  [`${year}/queryAwards`]: event.awards,
  [`${year}/leagues`]: { leagues: [] },
  [`${year}/highscores`]: event.worldHighScores,
  [`${year}/highscores/region/USUT`]: event.regionHighScores,
  ...Object.fromEntries(
    Object.entries(event.seasons).map(([number, season]) => [`${year}/ftcscout/events/${number}`, season])
  ),
};

/** Answers every gatool API call from the saved event. Unknown calls get a 404. */
export async function mockApi(page, overrides = {}) {
  await page.route("https://api.gatool.org/**", (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    const path = pathname.replace("/ftc/v2/", "");
    // Records come from teams at other events.
    const elsewhere = path.endsWith("/teams") && event.recordTeams[searchParams.get("eventCode")];
    const json = overrides[path] ?? (elsewhere || answers[path]);
    return json
      ? route.fulfill({ json, headers: { "access-control-allow-origin": "*" } })
      : route.fulfill({ status: 404, body: "" });
  });
  // Tests stay offline. Screenshots set FONTS=1 to load the real typeface.
  if (!process.env.FONTS) await page.route(/typekit\.net/, (route) => route.abort());
  await page.route(/ftcvideos|gravatar/, (route) => route.abort());
}

export async function openEvent(page, overrides) {
  await page.clock.install({ time: new Date("2026-12-05T18:20:00Z") });
  await mockApi(page, overrides);
  await page.goto("/");
  const picker = page.getByRole("combobox").nth(2);
  await expect(picker).toBeEnabled();
  // A tap that lands while the list is still opening can miss, so check the
  // header and tap again.
  await expect(async () => {
    await picker.fill("Beehive Qualifier");
    await page.getByRole("option", { name: "Beehive Qualifier" }).click();
    await expect(page.getByRole("banner")).toContainText("Beehive Qualifier", { timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  await tab(page, "Announce");
  await expect(page.getByRole("heading", { name: "Perfect Paradox" })).toBeVisible({ timeout: 30_000 });
}

export async function tab(page, name) {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).click();
}

export async function more(page, name) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

export { event };
