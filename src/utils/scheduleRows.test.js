import { describe, expect, it } from "vitest";
import { buildScheduleRows, earnedBonuses, filterScheduleRows } from "./scheduleRows";

const teams = (red1, red2, blue1, blue2) => [
  { station: "Red2", teamNumber: red2 }, { station: "Red1", teamNumber: red1 },
  { station: "Blue1", teamNumber: blue1 }, { station: "Blue2", teamNumber: blue2 },
];
const match = (matchNumber, red, blue, more = {}) => ({
  matchNumber, startTime: "2026-12-05T11:00:00", teams: teams(1, 2, 3, 4),
  scoreRedFinal: red, scoreBlueFinal: blue, postResultTime: red == null ? null : "2026-12-05T11:10:00", ...more,
});
const quals = { schedule: [match(1, 63, 28), match(2, 10, 10), match(3, null, null, { teams: teams(5, 6, 33, 8) })] };
const ftcMode = { value: "FTCOnline" };
const before = "2026-12-05T09:00:00";
const during = "2026-12-05T11:30:00";

describe("buildScheduleRows", () => {
  it("lines up with the match numbers Announce uses", () => {
    const rows = buildScheduleRows({
      qualSchedule: quals, ftcMode, now: during,
      playoffSchedule: { schedule: [match(1, 50, 50, { winner: { winner: "tie", tieWinner: "blue" } })] },
    });
    expect(rows.map((row) => [row.code, row.value, row.winner])).toEqual([
      ["Q1", 1, "red"], ["Q2", 2, "tie"], ["Q3", 3, null], ["M1", 4, "blue"],
    ]);
    expect(rows[0].red).toEqual([1, 2]);
  });

  it("counts practice matches only while Announce still shows them", () => {
    const practiceSchedule = { schedule: [match(1, null, null)] };
    const values = (now) => buildScheduleRows({ practiceSchedule, qualSchedule: quals, ftcMode, now }).map((row) => row.value);
    expect(values(before)).toEqual([1, 2, 3, 4]);
    expect(values(during)).toEqual([null, 1, 2, 3]);
  });

  it("can hide practice", () => {
    const rows = buildScheduleRows({
      practiceSchedule: { schedule: [match(1)] }, qualSchedule: quals, hidePracticeSchedule: true, ftcMode, now: before,
    });
    expect(rows[0].code).toBe("Q1");
  });

  it("survives nothing loaded", () => expect(buildScheduleRows({})).toEqual([]));
});

it("numbers playoff matches like the bracket, even after a tiebreaker", () => {
  const rows = buildScheduleRows({
    ftcMode,
    playoffSchedule: { schedule: [match(3, 67, 67, { series: 3 }), match(4, 117, 66, { series: 3 }), match(5, 32, 46, { series: 4 })] },
  });
  expect(rows.map((row) => row.code)).toEqual(["M3", "M3+1", "M4"]);
});

it("lists only the bonus points that were earned", () => {
  expect(earnedBonuses({ swarmRP: true, pollinator1RP: false, pollinator2RP: true, rp: 4 })).toEqual(["S", "P2"]);
  expect(earnedBonuses(undefined)).toEqual([]);
});

describe("filterScheduleRows", () => {
  const rows = buildScheduleRows({ qualSchedule: quals, ftcMode, now: during });
  const codes = (filter) => filterScheduleRows(rows, filter).map((row) => row.code);
  it("filters by state and team", () => {
    expect(codes({ show: "upcoming" })).toEqual(["Q3"]);
    expect(codes({ show: "played" })).toEqual(["Q1", "Q2"]);
    expect(codes({ team: " 33 " })).toEqual(["Q3"]);
    expect(codes({ team: "999" })).toEqual([]);
    expect(codes()).toHaveLength(3);
  });
});
