import { MemoryRouter } from "react-router-dom";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const settings = vi.hoisted(() => ({ current: {} }));
vi.mock("../../contexts/SettingsContext", () => ({ useSettings: () => settings.current }));
vi.mock("../AuthWidget", () => ({ default: () => null }));

import AnnounceCards from "./AnnounceCards";
import GlanceGrid from "./GlanceGrid";
import { PhoneViewProvider } from "../../contexts/PhoneViewContext";
import PhoneNavigation from "./PhoneNavigation";
import PlayByPlayGrid from "./PlayByPlayGrid";
import RankList from "./RankList";
import TeamList from "./TeamList";
import { rankTone } from "./RankBadge";
import { PhoneMatchBar, PhoneMatchHeader, shortMatchLabel } from "./PhoneMatchControls";

const awards = Array.from({ length: 6 }, (_, index) => ({ year: 2026, name: `Award ${index}`, eventCode: "UT" }));
const team = (teamNumber, more) => ({
  teamNumber, nameShort: `Team ${teamNumber}`, city: "Sandy", stateProv: "UT", country: "USA",
  organization: "Beehive", rookieYear: 2014, rank: 3, sortOrder1: 3.6, qualAverage: 60.257, wins: 4, losses: 1, ties: 0, ...more,
});
const order = ["Blue1", "Red2", "Blue2", "Red1", "Blue3", "Red3"];
const details = { Red1: team(8400, { awards: { 2026: { awards } } }), Red2: team(39315), Blue1: team(36546), Blue2: team(28285), Blue3: {}, Red3: {} };

beforeEach(() => {
  settings.current = { timeFormat: { value: "h:mm:ss a" } };
  // Offcanvas asks for breakpoints and jsdom has none.
  vi.stubGlobal("matchMedia", () => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => vi.unstubAllGlobals());

describe("AnnounceCards", () => {
  const show = (props) => render(
    <AnnounceCards displayOrder={["Red1", "Red2", "Red3", "Blue1", "Blue2", "Blue3"]} teamDetails={details}
      matchDetails={{ description: "Qualification 1" }} showRank selectedYear={{ value: "2026" }} selectedEvent={{ value: {} }} {...props} />
  );

  it("reads out red, then blue, and skips the empty third station", () => {
    show();
    const names = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(names).toEqual(["Team 8400", "Team 39315", "Team 36546", "Team 28285"]);
    expect(screen.getAllByText("Rank 3")).toHaveLength(4);
  });

  it("folds long award lists", () => {
    show();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Show all 6 awards" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
  });

  it("respects the display settings", () => {
    settings.current = { showAwards: false };
    show({ showRank: false });
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    expect(screen.queryByText("Rank 3")).not.toBeInTheDocument();
  });

  it("says so when playoff teams are not known yet", () => {
    show({ teamDetails: {} });
    expect(screen.getAllByText("Teams not set yet")).toHaveLength(2);
  });
});

describe("GlanceGrid", () => {
  const show = (props) => render(<GlanceGrid displayOrder={order} teamDetails={{ ...details, Red2: team(39315, { robotName: "Bumpy" }) }} showRank {...props} />);

  it("shows number, name and robot of all four", () => {
    show();
    expect(screen.getAllByRole("button").map((tile) => tile.textContent))
      .toEqual(["36546Team 36546", "39315Team 39315Bumpy", "28285Team 28285", "8400Team 8400"]);
  });

  it("opens one, swaps to another, and goes back", () => {
    show({ EPA: [{ teamNumber: 39315, epa: { epa: { total_points: { mean: 36.339 } } } }] });
    fireEvent.click(screen.getByRole("button", { name: /39315/ }));
    expect(within(screen.getByRole("article")).getByText("Beehive")).toBeInTheDocument();
    expect(screen.getByText("36.33")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Team/ })).toHaveLength(3);
    // Alliances stay together in the bottom row: blue, blue, then the other red.
    const slot = (name) =>
      screen.getByRole("button", { name }).closest(".m-tile").style.getPropertyValue("--slot");
    expect([slot(/36546/), slot(/28285/), slot(/8400/)]).toEqual(["0", "1", "2"]);
    expect(screen.getByRole("button", { name: "Show all teams" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /8400/ }));
    expect(within(screen.getByRole("article")).getByRole("heading")).toHaveTextContent("Team 8400");
    fireEvent.click(screen.getByRole("button", { name: "Show all teams" }));
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("does not open an empty station", () => {
    show({ teamDetails: {} });
    expect(screen.getAllByText("TBD")).toHaveLength(4);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("PlayByPlayGrid", () => {
  it("keeps the field order and shows stats in quals", () => {
    render(<PlayByPlayGrid displayOrder={order} teamDetails={details} />);
    expect(screen.getAllByRole("article").map((card) => within(card).getByRole("heading").textContent))
      .toEqual(["Team 36546", "Team 39315", "Team 28285", "Team 8400"]);
    expect(screen.getAllByText("4-1-0")).toHaveLength(4);
    expect(screen.getAllByText("60.25")).toHaveLength(4);
  });

  it("shows a third robot row only when it is used, and hides quals stats in playoffs", () => {
    const { container } = render(
      <PlayByPlayGrid displayOrder={order} teamDetails={{ ...details, Red3: team(5026) }} inPlayoffs />
    );
    expect(container.querySelectorAll(".m-robot")).toHaveLength(6);
    expect(screen.queryByText("Record")).not.toBeInTheDocument();
  });

  it("shows RP to climb only when there is somewhere to climb", () => {
    const late = (needed) => ({ showRankThreshold: true, rankThreshold: { needed } });
    render(<PlayByPlayGrid displayOrder={["Blue1", "Red1"]} teamDetails={{ Blue1: team(1, late(3)), Red1: team(2, late(0)) }} />);
    expect(screen.getAllByText("RP to climb")).toHaveLength(1);
  });
});

describe("match controls", () => {
  const menu = [{ value: 1, label: "Qualification 1 of 2", matchCompleted: true }, { value: 2, label: "Qualification 2 of 2" }];

  it("steps, jumps, and stops at the ends", () => {
    const onPick = vi.fn(), onNext = vi.fn(), onPrevious = vi.fn();
    render(<PhoneMatchBar matchMenu={menu} currentMatch={1} onPick={onPick} onNext={onNext} onPrevious={onPrevious} />);
    expect(screen.getByRole("button", { name: "Previous match" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next match" }));
    expect(onNext).toHaveBeenCalledOnce();
    fireEvent.change(screen.getByLabelText("Jump to match"), { target: { value: "2" } });
    expect(onPick).toHaveBeenCalledWith(menu[1]);
    expect(screen.getByRole("option", { name: "Qual 1 of 2, played" })).toBeInTheDocument();
  });

  it("shortens bracket names", () => {
    expect(shortMatchLabel("Upper Bracket  Round 1 Match 2")).toBe("Upper R1 M2");
  });

  it("puts the score in the same order as the page", () => {
    const match = { description: "Qualification 1", postResultTime: "x", scoreRedFinal: 63, scoreBlueFinal: 28 };
    const { container } = render(<PhoneMatchHeader matchDetails={match} actions={[]} blueFirst />);
    expect(container.querySelector(".m-score").textContent).toBe("Blue 28Red winsRed 63");
  });

  it("offers team changes in test matches", () => {
    const onClick = vi.fn();
    render(<PhoneMatchHeader adHocMode actions={[{ label: "Change teams", onClick }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Change teams" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { name: "Test match" })).toBeInTheDocument();
  });
});

describe("lists", () => {
  it("colors ranks like the original table", () => {
    const eight = { count: 8 };
    expect([1, 8, 10, 11].map((rank) => rankTone(rank, eight))).toEqual(["first", "captain", "bubble", "plain"]);
    expect(rankTone(5, { count: 4 })).toBe("bubble");
  });

  it("sorts ranks", () => {
    const onSort = vi.fn();
    render(<RankList rows={[team(5026)]} sort="" onSort={onSort} communityUpdates={[{ teamNumber: 5026, updates: { nameShortLocal: "Tesla" } }]} />);
    expect(screen.getByText("Tesla")).toBeInTheDocument();
    expect(screen.getByLabelText("Sort by")).toHaveValue("rank");
    fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "-qualAverage" } });
    expect(onSort).toHaveBeenCalledWith("-qualAverage");
  });

  it("searches teams and only offers editing with permission", () => {
    const props = { teams: [team(5026), team(8400, { city: "Cedar City" })], onEdit: vi.fn() };
    const { rerender } = render(<TeamList {...props} />);
    fireEvent.change(screen.getByLabelText("Search teams"), { target: { value: "cedar" } });
    expect(screen.queryByText("Team 5026")).not.toBeInTheDocument();
    expect(screen.queryByText("Edit team 8400")).not.toBeInTheDocument();
    rerender(<TeamList {...props} canEdit />);
    fireEvent.click(screen.getByText("Edit team 8400"));
    expect(props.onEdit).toHaveBeenCalledWith(props.teams[1]);
  });
});

describe("PhoneNavigation", () => {
  const nav = (path, props) => render(
    <MemoryRouter initialEntries={[path]}>
      <PhoneNavigation ready={{ announce: "ready", ranks: "notready" }} isOnline ftcMode={{ value: "FTCOnline" }} {...props} />
    </MemoryRouter>
  );

  it("marks the current tab and warns about missing data once an event is picked", () => {
    nav("/ranks", { selectedEvent: { value: { name: "Beehive Qualifier" } } });
    expect(screen.getByRole("link", { name: /Ranks/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Ranks/ })).toHaveTextContent("not loaded");
    expect(screen.getByRole("link", { name: "Change event" })).toHaveTextContent("Beehive Qualifier");
  });

  it("offers the view switch on Announce and focus only where it can be undone", () => {
    const view = { announceView: "intro", setAnnounceView: vi.fn(), focus: false, setFocus: vi.fn() };
    const at = (path) => render(
      <MemoryRouter initialEntries={[path]}>
        <PhoneViewProvider value={view}>
          <PhoneNavigation ready={{}} isOnline ftcMode={{ value: "FTCOnline" }} selectedEvent={{ value: { name: "Beehive" } }} />
        </PhoneViewProvider>
      </MemoryRouter>
    );
    const announce = at("/announce");
    fireEvent.click(screen.getByRole("button", { name: "Glance" }));
    expect(view.setAnnounceView).toHaveBeenCalledWith("glance");
    fireEvent.click(screen.getByRole("button", { name: "Focus mode" }));
    expect(view.setFocus).toHaveBeenCalledWith(true);
    announce.unmount();
    const play = at("/playbyplay");
    expect(screen.queryByRole("button", { name: "Glance" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Focus mode" })).toBeInTheDocument();
    play.unmount();
    at("/ranks");
    expect(screen.queryByRole("button", { name: "Focus mode" })).not.toBeInTheDocument();
  });

  it("stays quiet before an event is picked", () => {
    nav("/");
    expect(screen.queryByText("not loaded")).not.toBeInTheDocument();
    expect(screen.getByText("Choose an event")).toBeInTheDocument();
  });

  it("keeps every other page and the credits in More", () => {
    const onHelp = vi.fn();
    nav("/", { onHelp });
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    const sheet = within(screen.getByRole("dialog"));
    for (const name of ["Setup", "Teams", "Alliance selection", "Awards", "Stats", "Play-by-play", "Emcee numbers", "Dad jokes"]) {
      expect(sheet.getByRole("link", { name })).toBeInTheDocument();
    }
    expect(sheet.getByText(/Arthur Rosa & James Lockman/)).toBeInTheDocument();
    fireEvent.click(sheet.getByRole("button", { name: "Help" }));
    expect(onHelp).toHaveBeenCalledOnce();
  });
});
