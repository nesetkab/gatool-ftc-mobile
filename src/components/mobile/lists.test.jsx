import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { commonFoulsFTC } from "../../data/foulsFTC";
import { scoring, terms } from "../../data/biobuzz";
import { iconNames } from "./GameIcon";
import FoulRows, { calm } from "./FoulRows";
import HighScoreCard, { linesOf } from "./HighScoreCard";
import PhoneStats, { groupRecords } from "./PhoneStats";
import { buildScheduleRows } from "../../utils/scheduleRows";
import PlayoffBracket, { bracketOf } from "./PlayoffBracket";
import PlayoffList, { roundName } from "./PlayoffList";

const teams = (red, blue) => [
  ...red.map((teamNumber, index) => ({ station: `Red${index + 1}`, teamNumber })),
  ...blue.map((teamNumber, index) => ({ station: `Blue${index + 1}`, teamNumber })),
];
const match = (series, description, red, blue, scoreRedFinal, scoreBlueFinal) => ({
  series,
  description,
  tournamentLevel: "PLAYOFF",
  actualStartTime: scoreRedFinal == null ? null : "2026-12-05T16:00:00",
  scoreRedFinal,
  scoreBlueFinal,
  teams: teams(red, blue),
});

describe("PlayoffList", () => {
  const first = { alliance: "Alliance 1" };
  const second = { alliance: "Alliance 2" };
  const props = {
    rows: buildScheduleRows({
      ftcMode: { value: "FTCOnline" },
      playoffSchedule: {
        schedule: [
          match(1, "Upper Bracket  Round 1 Match 1", [10, 11], [20, 21], 50, 50),
          match(1, "Upper Bracket  Round 1 Match 1 Tiebreaker", [10, 11], [20, 21], 80, 60),
          match(2, "Final Bracket  Round 2 Match 2", [10, 11], [], null, null),
        ],
      },
    }),
    alliances: {
      Lookup: { 10: first, 11: first, 20: second, 21: second },
      alliances: [
        { name: "Alliance 1", captain: 10, round1: 11 },
        { name: "Alliance 2", captain: 20, round1: 21 },
      ],
    },
    nameOf: (number) => (number === 10 ? "Tens" : ""),
    remapNumberToString: String,
  };

  it("lists rounds, alliances, and a record that counts a replayed match once", () => {
    render(<MemoryRouter><PlayoffList {...props} onAnnounce={vi.fn()} /></MemoryRouter>);
    expect(screen.getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Upper bracket, round 1", "Final", "Alliances",
    ]);
    expect(screen.getByText("M1+1")).toBeInTheDocument();
    expect(screen.getByText("TBD")).toBeInTheDocument();
    expect(screen.getAllByText("Tens")).toHaveLength(4);
    expect(screen.getByText("1-0")).toBeInTheDocument();
    expect(screen.getByText("0-1")).toBeInTheDocument();
  });

  it("opens a match on Announce", () => {
    const onAnnounce = vi.fn();
    render(<MemoryRouter><PlayoffList {...props} onAnnounce={onAnnounce} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /Match 2/ }));
    expect(onAnnounce).toHaveBeenCalledWith({ value: 3 });
  });

  it("draws the bracket in rounds, with the names", () => {
    const bracket = bracketOf(props.rows);
    expect(bracket.rounds).toEqual([1, 2]);
    expect(bracket.cells.map(({ lane, round, rows }) => [lane, round, rows.length])).toEqual([["upper", 1, 2], ["final", 2, 1]]);
    const onAnnounce = vi.fn();
    render(<MemoryRouter><PlayoffBracket {...props} bracket={bracket} onAnnounce={onAnnounce} /></MemoryRouter>);
    expect(screen.getAllByText("Tens")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: /Match 2/ }));
    expect(onAnnounce).toHaveBeenCalledWith({ value: 3 });
  });

  it("has no bracket for a format without rounds", () => {
    expect(bracketOf([{ match: { description: "Finals 1" } }])).toBeNull();
    expect(bracketOf([])).toBeNull();
  });

  it("names rounds that do not follow the FTC wording", () => {
    expect(roundName("Finals 1")).toBe("Final");
    expect(roundName(undefined)).toBe("Matches");
  });
});

describe("PhoneStats", () => {
  const record = { score: 107, matchName: "Qualification 27", alliance: "Red", allianceMembers: "5026 33748", eventName: "X" };

  it("shows one match once, with every record it holds", () => {
    const highscores = {
      overallqual: record,
      penaltyFreequal: record,
      offsettingqual: { ...record, score: 60, matchName: "Qualification 3" },
      overallplayoff: {},
    };
    expect(groupRecords(highscores, "", "qual").map(({ labels }) => labels)).toEqual([
      ["Highest score", "No penalties in match"],
      ["Offsetting penalties"],
    ]);
    render(<PhoneStats sections={[{ title: "This event", highscores, eventName: () => "" }]} nameOf={(number) => (String(number) === "5026" ? "Fives" : "")} remapNumberToString={String} />);
    expect(screen.getAllByText("107")).toHaveLength(1);
    expect(screen.getAllByText("Fives")).toHaveLength(2);
    expect(screen.queryByText("Playoffs")).not.toBeInTheDocument();
  });

  it("reads world records, which carry the season in their name", () => {
    expect(groupRecords({ "2026overallqual": record }, "2026", "qual")).toHaveLength(1);
  });
});

describe("FoulRows", () => {
  it("finds a rule by what it is about and unfolds it", () => {
    render(<FoulRows fouls={commonFoulsFTC} />);
    fireEvent.change(screen.getByLabelText("Search rules"), { target: { value: "3-count" } });
    const rows = screen.getAllByRole("group");
    expect(rows).toHaveLength(1);
    expect(within(rows[0]).getByText("G421")).toBeInTheDocument();
    expect(within(rows[0]).getByText(/more than 3 seconds/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Search rules"), { target: { value: "zebra" } });
    expect(screen.getByText("No rules match that search")).toBeInTheDocument();
  });

  it("hands the rule over when it is there to be picked", () => {
    const onPick = vi.fn();
    render(<FoulRows fouls={commonFoulsFTC} onPick={onPick} />);
    fireEvent.click(screen.getByRole("button", { name: /G420/ }));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ code: "G420" }));
  });

  it("lists every rule once, and calms the capitals", () => {
    const codes = commonFoulsFTC.map(({ code }) => code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(calm("ROBOTS on the FIELD.")).toBe("Robots on the field.");
    expect(calm("VERBAL WARNING. MAJOR FOUL at a FIRST event.")).toBe("Verbal warning. Major foul at a FIRST event.");
  });
});

describe("GameIcon", () => {
  it("has a drawing for every tile, and no spare ones", () => {
    const used = new Set([...scoring, ...terms].flatMap(({ tiles }) => tiles.map(([icon]) => icon)));
    expect([...used].sort()).toEqual([...iconNames].sort());
  });
});

describe("HighScoreCard", () => {
  const record = (score, matchName, alliance = "Red") => ({ score, matchName, alliance, eventName: "UT", allianceMembers: "1 2" });

  it("says a record once, however many kinds it holds", () => {
    const best = record(91, "Qualification 20");
    expect(linesOf({ label: "Region", penaltyFree: best, overall: { ...best }, allianceContribution: { ...best } })).toHaveLength(1);
    const lines = linesOf({ label: "World", penaltyFree: best, overall: record(400, "Qualification 7"), allianceContribution: { ...best } });
    expect(lines.map(({ record: { score } }) => score)).toEqual([91, 400]);
    expect(linesOf({ label: "Empty" })).toEqual([]);
  });

  it("says how much of a score is penalties, on every line that knows", () => {
    const show = (penaltyPoints, kind = "overall") => {
      const { container, unmount } = render(
        <HighScoreCard nameOf={() => ""} remapNumberToString={String} eventName={() => ""}
          sections={[{ label: "World", [kind]: { ...record(400, "Qualification 7"), penaltyPoints } }]} />
      );
      const text = container.querySelector(".m-record-text > span").textContent;
      unmount();
      return text;
    };
    expect(show(0)).toBe("World no penalty points");
    expect(show(380)).toBe("World 380 from penalties");
    expect(show(20, "allianceContribution")).toBe("World 20 from penalties taken off");
    expect(show(undefined)).toBe("World");
  });

  it("shows the teams in their color, and nothing without records", () => {
    const props = { nameOf: (number) => (String(number) === "1" ? "Ones" : ""), remapNumberToString: String, eventName: () => "Hillcrest" };
    const { container, rerender } = render(<HighScoreCard {...props} sections={[{ label: "Region", overall: record(91, "Final  Match 1", "Blue") }]} />);
    expect(container.querySelector(".m-names--blue")).toHaveTextContent(/1\s*Ones\s*2/);
    expect(screen.getByText("Final Match 1, Hillcrest")).toBeInTheDocument();
    rerender(<HighScoreCard {...props} sections={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
