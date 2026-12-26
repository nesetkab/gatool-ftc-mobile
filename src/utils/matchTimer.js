// BIOBUZZ Competition Manual, section 10.4 and table 9-1. Seconds.
const AUTO = 30;
const TRANSITION = 8;
const TELEOP = 120;
export const MATCH_LENGTH = AUTO + TRANSITION + TELEOP;
/** Where the lines go on the progress bar: transition, teleop, 1:00 and 0:20. */
export const MARKS = [AUTO, AUTO + TRANSITION, MATCH_LENGTH - 60, MATCH_LENGTH - 20];

export const clockText = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * What the field timer shows this long after the start: 2:30 to 2:00 in auto,
 * then 0:08 to 0:01 for the transition, then 2:00 down to 0:00 in teleop.
 */
export function timerAt(elapsedMs) {
  const elapsed = Math.max(0, elapsedMs / 1000);
  const at = (phase, end, label) => ({
    phase,
    label,
    clock: clockText(Math.ceil(end - elapsed)),
    done: Math.min(1, Math.ceil(elapsed) / MATCH_LENGTH),
  });
  if (elapsed < AUTO) return at("auto", AUTO + TELEOP, "Auto");
  if (elapsed < AUTO + TRANSITION) return at("transition", AUTO + TRANSITION, "Transition");
  const left = MATCH_LENGTH - elapsed;
  if (left <= 0) return { phase: "over", label: "Match over", clock: "0:00", done: 1 };
  if (left <= 20) return at("last", MATCH_LENGTH, "Last 20 seconds");
  if (left <= 60) return at("flowers", MATCH_LENGTH, "Flowers open");
  return at("teleop", MATCH_LENGTH, "Teleop");
}
