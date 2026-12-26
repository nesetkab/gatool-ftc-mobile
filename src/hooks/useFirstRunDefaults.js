import localforage from "localforage";
import { useEffect } from "react";
import { FTCSupportedYears, defaultProgram } from "../data/ftcSeasons";

/**
 * Opens a fresh install on FTC and the current season. Anything already saved
 * wins, including `false`, which means FRC.
 *
 * This reads storage first instead of using default values. A default would
 * show for a moment before a saved choice loads, and that is long enough to
 * fetch the wrong event list.
 */
export function useFirstRunDefaults({ setFTCMode, setSelectedYear }) {
  useEffect(() => {
    let cancelled = false;
    async function applyDefaults() {
      try {
        const saved = await Promise.all(
          ["setting:ftcMode", "setting:selectedYear", "setting:selectedEvent"].map((key) =>
            localforage.getItem(key)
          )
        );
        const isFresh = saved.every((value) => value === null || value === "null");
        if (cancelled || !isFresh) return;
        setFTCMode((current) => current ?? defaultProgram);
        setSelectedYear((current) => current ?? FTCSupportedYears[0]);
      } catch {
        // usePersistentState already reports unreadable storage.
      }
    }
    applyDefaults();
    return () => {
      cancelled = true;
    };
  }, [setFTCMode, setSelectedYear]);
}
