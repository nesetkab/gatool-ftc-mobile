import { useEffect, useState } from "react";
import { usePhoneView } from "../contexts/PhoneViewContext";
import { timerAt } from "../utils/matchTimer";

/**
 * The running match, or null. It counts from the saved start time, so a locked
 * phone, another tab, or a reload does not make it drift.
 *
 * @param {string} [match] A finished timer goes away when another match is up.
 */
export default function useMatchTimer(match) {
  const { matchTimer } = usePhoneView();
  const startedAt = matchTimer?.startedAt;
  const [, setShown] = useState("");

  useEffect(() => {
    if (!startedAt) return undefined;
    const tick = () => {
      const next = timerAt(Date.now() - startedAt);
      // Same text, no render.
      setShown(`${next.phase} ${next.clock}`);
      if (next.phase === "over") clearInterval(timer);
    };
    const timer = setInterval(tick, 100);
    tick();
    return () => clearInterval(timer);
  }, [startedAt]);

  if (!startedAt) return null;
  const now = timerAt(Date.now() - startedAt);
  return now.phase === "over" && match !== matchTimer.match ? null : now;
}
