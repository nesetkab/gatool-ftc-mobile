import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CheatsheetPage from "./CheatsheetPage";

vi.mock("contexts/EventDataContext", () => ({ useEventData: vi.fn() }));
vi.mock("../contexts/SettingsContext", () => ({ useSettings: () => ({}) }));
vi.mock("../contextProviders/AuthClientContext", () => ({
  apiBaseUrl: "https://api.gatool.org/v3/",
  UseAuthClient: () => [{}],
}));
vi.mock("../hooks/useIsPhone", () => ({ default: vi.fn(() => false) }));

import { useEventData } from "contexts/EventDataContext";
import useIsPhone from "../hooks/useIsPhone";

function setupMocks(overrides = {}) {
  useEventData.mockReturnValue({
    selectedEvent: { value: { code: "NYTR" }, label: "Test Event" },
    selectedYear: { value: "2026" },
    eventLabel: "Test Event",
    ftcMode: false,
    teamList: {
      teams: [
        {
          teamNumber: 254,
          nameShort: "Poofs",
          city: "San Jose",
          stateProv: "CA",
          country: "USA",
        },
      ],
    },
    communityUpdates: [{ teamNumber: 254, updates: { nameShortLocal: "Local Poofs" } }],
    robotImages: [],
    ...overrides,
  });
}

describe("CheatsheetPage", () => {
  beforeEach(() => {
    setupMocks();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(["pdf"]),
    }));
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the FRC cheat sheet download link", () => {
    render(<CheatsheetPage />);
    expect(screen.getByText("Download the Cheat Sheet")).toBeInTheDocument();
    expect(screen.getByAltText("Cheatsheet")).toHaveAttribute(
      "src",
      "/cheatsheet/rebuilt-cheat-sheet-04222026.png"
    );
  });

  it("shows the FTC cheat sheet when in FTC mode", () => {
    setupMocks({ ftcMode: { value: "FTCOnline", label: "FTC Online" } });
    render(<CheatsheetPage />);
    expect(screen.getByAltText("Cheatsheet")).toHaveAttribute(
      "src",
      "/cheatsheet/biobuzz_cheat_sheet_10132026.png"
    );
    expect(screen.queryByRole("button", { name: "Match Replay" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Match Repost" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Announce Card" })).not.toBeInTheDocument();
  });

  it("does not show match announcements in FTC offline mode", () => {
    setupMocks({ ftcMode: { value: "FTCLocal", label: "FTC Local Server" } });
    render(<CheatsheetPage />);
    expect(screen.queryByRole("button", { name: "Match Replay" })).not.toBeInTheDocument();
  });

  it("shows the FIRST Global cheat sheet when in FIRST Global mode", () => {
    setupMocks({ ftcMode: { value: "FIRSTGlobal", label: "FIRST Global" } });
    render(<CheatsheetPage />);
    expect(screen.getByAltText("Cheatsheet")).toHaveAttribute(
      "src",
      "/cheatsheet/IGNITING_INNOVATION_Cheat_Sheet_10062026.png"
    );
    expect(screen.queryByRole("button", { name: "Match Replay" })).not.toBeInTheDocument();
  });

  it("downloads the cheat sheet PDF via fetch", async () => {
    render(<CheatsheetPage />);
    fireEvent.click(screen.getByText("Download the Cheat Sheet"));
    expect(fetch).toHaveBeenCalledWith(
      "/cheatsheet/rebuilt-cheat-sheet-04222026.pdf"
    );
  });

  it("explains the game words below the FTC picture", () => {
    setupMocks({ ftcMode: { value: "FTCOnline" } });
    render(<CheatsheetPage />);
    for (const word of ["Pollen", "Nectar", "Hive", "Flower", "Garden", "Surrogate"]) {
      expect(screen.getByRole("button", { name: word })).toBeInTheDocument();
    }
  });

  it("is text instead of a wide picture on a phone", () => {
    useIsPhone.mockReturnValue(true);
    setupMocks({ ftcMode: { value: "FTCOnline" } });
    render(<CheatsheetPage />);
    expect(screen.queryByAltText("Cheatsheet")).not.toBeInTheDocument();
    expect(screen.getByText("Pollinator 2")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "How a flower scores" })).toHaveTextContent(/8.*5/);
    fireEvent.click(screen.getByRole("button", { name: "Terms" }));
    expect(screen.queryByText(/Yellow ball/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pollen" }));
    expect(screen.getByText(/Yellow ball/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pollen" }));
    expect(screen.queryByText(/Yellow ball/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Flower" }));
    expect(screen.getByRole("group", { name: "How a flower scores" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Field" }));
    expect(screen.getByRole("img", { name: /BIOBUZZ field/ })).toBeInTheDocument();
    expect(screen.getByText("Download the Cheat Sheet")).toBeInTheDocument();
    useIsPhone.mockReturnValue(false);
  });
});
