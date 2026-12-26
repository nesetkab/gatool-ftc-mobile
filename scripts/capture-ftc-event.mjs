// Saves one FTC event for the phone tests, so they never need the network.
//   node scripts/capture-ftc-event.mjs [year] [eventCode]
// Behind a proxy on Node 22.21+, set NODE_USE_ENV_PROXY=1.
import { writeFile } from "node:fs/promises";

const [year = "2026", code = "USUTSAQ"] = process.argv.slice(2);
const base = `https://api.gatool.org/ftc/v2/${year}`;

async function get(path, init) {
  const response = await fetch(`${base}/${path}`, init);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

// Award data can name students. The tests do not need that, so drop it.
function dropNames(value) {
  if (Array.isArray(value)) return value.map(dropNames);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, key === "person" ? null : dropNames(inner)])
  );
}

const { events } = await get("events");
const event = events.find((entry) => entry.code === code);
if (!event) throw new Error(`No event ${code} in ${year}`);

const [teams, rankings, alliances, qual, playoff, qualScores, playoffScores, quickStats, updates, worldHighScores, regionHighScores] =
  await Promise.all([
    get(`teams?eventCode=${code}`),
    get(`rankings/${code}`),
    get(`alliances/${code}`),
    get(`schedule/hybrid/${code}/qual`),
    get(`schedule/hybrid/${code}/playoff`),
    get(`scores/${code}/qual`),
    get(`scores/${code}/playoff`),
    get(`ftcscout/events/${code}/quick-stats`),
    get(`communityUpdates/${code}`),
    get("highscores"),
    get(`highscores/region/${event.regionCode}`),
  ]);
const teamNumbers = teams.teams.map((team) => team.teamNumber);
const awards = await get("queryAwards", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ teams: teamNumbers }),
});

const seasons = Object.fromEntries(
  await Promise.all(teamNumbers.map(async (number) => [number, await get(`ftcscout/events/${number}`)]))
);

const recordTeams = {};
for (const { matchData } of [...worldHighScores, ...regionHighScores]) {
  const { eventCode } = matchData.event;
  if (eventCode === code || recordTeams[eventCode]) continue;
  const list = await get(`teams?eventCode=${eventCode}`);
  recordTeams[eventCode] = { teams: list.teams.map(({ teamNumber, nameShort }) => ({ teamNumber, nameShort })) };
}

const fixture = {
  year,
  code,
  events: { events: events.filter((entry) => entry.regionCode === event.regionCode) },
  teams, rankings, alliances, qual, playoff, qualScores, playoffScores, quickStats, seasons, awards, worldHighScores, regionHighScores, recordTeams,
  // Community notes are written by volunteers about real teams, so leave them out.
  updates: updates.map((row) => ({ teamNumber: row.teamNumber })),
};
await writeFile(new URL("../e2e/fixtures/event.json", import.meta.url), `${JSON.stringify(dropNames(fixture))}\n`);
console.log(`Saved ${code} with ${teamNumbers.length} teams`);
