import moment from "moment";

/** How far a match is from its scheduled start, in minutes. Positive is late. */
export function matchDelay(match, now = moment()) {
  if (!match?.startTime) return { minutes: null, level: "success" };
  const minutes = moment(match.actualStartTime || now).diff(match.startTime, "minutes");
  const level = minutes < 10 ? "success" : minutes < 20 ? "warning" : "danger";
  return { minutes, level };
}

/** Short status for a phone. Falls back to the date when the match is not today. */
export function matchStatusText(match, now = moment(), timeFormat = "h:mm a") {
  const shortFormat = timeFormat.replace(":ss", "");
  if (match?.actualStartTime) {
    return `Played ${moment(match.actualStartTime).format(`ddd ${shortFormat}`)}`;
  }
  if (!match?.startTime) return "Unscheduled";
  const { minutes } = matchDelay(match, now);
  const start = moment(match.startTime);
  if (Math.abs(minutes) >= 180) return start.format(`ddd MMM D, ${shortFormat}`);
  if (minutes < 0) return `${start.format(shortFormat)}, in ${-minutes} min`;
  if (minutes === 0) return `${start.format(shortFormat)}, now`;
  return `${start.format(shortFormat)}, ${minutes} min late`;
}
