import { useEffect } from "react";

/**
 * Keeps the screen on while `active`. The browser drops the lock whenever the
 * tab is hidden, so it is requested again when the tab comes back.
 */
export default function useWakeLock(active) {
  useEffect(() => {
    if (!active || !navigator.wakeLock) return undefined;
    let lock = null;
    let stopped = false;

    async function request() {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped) next.release();
        else lock = next;
      } catch {
        // Low battery mode can refuse the lock. The app still works without it.
      }
    }

    request();
    document.addEventListener("visibilitychange", request);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, [active]);
}
