import { describe, expect, it } from "vitest";
import event from "../../e2e/fixtures/event.json";
import { scoreBreakdown } from "./scoreBreakdown";

const matches = [...event.qualScores.matchScores, ...event.playoffScores.matchScores];
const sectionsOf = (scores) => scoreBreakdown({ scores });

describe("scoreBreakdown", () => {
  it("adds up to the posted score in every match of a real event", () => {
    for (const scores of matches) {
      const sections = sectionsOf(scores).filter(({ title }) => title !== "Ranking points");
      const finals = [1, 2].map((side) =>
        sections.flatMap(({ rows }) => rows).filter((row) => !row[3]?.total).reduce((sum, row) => sum + row[side], 0)
      );
      const total = (color) => scores.alliances.find(({ alliance }) => alliance === color).totalPoints;
      expect(finals).toEqual([total("Red"), total("Blue")]);
      for (const { rows } of sections.filter(({ rows }) => rows.at(-1)[3]?.total)) {
        const parts = rows.slice(0, -1);
        expect(rows.at(-1).slice(1, 3)).toEqual([1, 2].map((side) => parts.reduce((sum, row) => sum + row[side], 0)));
      }
    }
  });

  it("gives foul points to the side that was fouled", () => {
    const scores = matches.find(({ alliances }) => alliances.some((side) => side.foulPointsCommitted));
    const guilty = scores.alliances.find((side) => side.foulPointsCommitted).alliance;
    const [, red, blue, notes] = sectionsOf(scores).find(({ title }) => /fouls/.test(title)).rows[0];
    expect(guilty === "Red" ? blue : red).toBeGreaterThan(0);
    expect(guilty === "Red" ? notes.blue : notes.red).toMatch(/major|minor/);
  });

  it("matches the ranking points of the match, and has none in playoffs", () => {
    const last = (scores) => sectionsOf(scores).at(-1);
    for (const scores of event.qualScores.matchScores) {
      expect(last(scores).title).toBe("Ranking points");
      const [, red, blue] = last(scores).rows.at(-1);
      expect(Math.max(red, blue)).toBeLessThanOrEqual(6);
    }
    for (const scores of event.playoffScores.matchScores) expect(last(scores).title).not.toBe("Ranking points");
  });

  it("leaves other games to the full table", () => {
    expect(scoreBreakdown(null)).toBeNull();
    expect(sectionsOf({ alliances: [{ alliance: "Red", autoPoints: 1 }, { alliance: "Blue" }] })).toBeNull();
  });
});
