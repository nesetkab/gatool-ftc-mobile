import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import useTeamNames, { resetTeamNames } from "./useTeamNames";

let event;
const disk = vi.hoisted(() => ({ text: null }));
vi.mock("contexts/EventDataContext", () => ({ useEventData: () => event }));
vi.mock("localforage", () => ({
  default: {
    getItem: async () => disk.text,
    setItem: async (_, text) => { disk.text = text; },
  },
}));

const answer = { ok: true, json: async () => ({ teams: [{ teamNumber: 25631, nameShort: "Proxima Nova" }] }) };

describe("useTeamNames", () => {
  beforeEach(() => {
    resetTeamNames();
    disk.text = null;
    vi.stubGlobal("fetch", vi.fn(async () => answer));
    event = {
      ftcMode: { value: "FTCOnline" },
      selectedYear: { value: 2026 },
      teamList: { teams: [{ teamNumber: 3747, nameShort: "The Hive" }] },
    };
  });
  afterEach(() => vi.unstubAllGlobals());

  it("knows the teams here without asking anyone", () => {
    const { result } = renderHook(() => useTeamNames());
    expect(result.current("3747")).toBe("The Hive");
    expect(result.current(1)).toBe("");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks for each other event once, also when two pages want it and the first one closes", async () => {
    const codes = ["USORSFM2", "USORSFM2", undefined];
    const first = renderHook(() => useTeamNames(codes));
    const second = renderHook(() => useTeamNames(codes));
    first.unmount();
    await waitFor(() => expect(second.result.current(25631)).toBe("Proxima Nova"));
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toMatch(/2026\/teams\?eventCode=USORSFM2$/);
  });

  it("keeps the names for when there is no signal", async () => {
    disk.text = JSON.stringify({ season: "FTC2026", events: ["USORSFM2"], names: { 25631: "Proxima Nova" } });
    const { result } = renderHook(() => useTeamNames(["USORSFM2"]));
    await waitFor(() => expect(result.current(25631)).toBe("Proxima Nova"));
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks again after a failure", async () => {
    fetch.mockRejectedValueOnce(new Error("offline"));
    const failed = renderHook(() => useTeamNames(["USORSFM2"]));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(failed.result.current(25631)).toBe("");
    failed.unmount();
    const { result } = renderHook(() => useTeamNames(["USORSFM2"]));
    await waitFor(() => expect(result.current(25631)).toBe("Proxima Nova"));
  });
});
