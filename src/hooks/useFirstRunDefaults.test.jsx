import localforage from "localforage";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { EventSelectionProvider, useEventSelection } from "../contexts/EventSelectionContext";
import { useFirstRunDefaults } from "./useFirstRunDefaults";

const open = () =>
  renderHook(
    () => {
      const selection = useEventSelection();
      useFirstRunDefaults(selection);
      return selection;
    },
    { wrapper: EventSelectionProvider }
  );

describe("useFirstRunDefaults", () => {
  beforeEach(() => localforage.clear());

  it("opens a fresh install on FTC and the current season", async () => {
    const { result } = open();
    await waitFor(() => expect(result.current.ftcMode?.value).toBe("FTCOnline"));
    expect(result.current.selectedYear.program).toBe("FTC");
    expect(result.current.selectedEvent).toBeNull();
  });

  it("leaves a saved FRC choice alone", async () => {
    await localforage.setItem("setting:ftcMode", "false");
    const { result } = open();
    await waitFor(() => expect(result.current.ftcMode).toBe(false));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(result.current.ftcMode).toBe(false);
    expect(result.current.selectedYear).toBeNull();
  });
});
