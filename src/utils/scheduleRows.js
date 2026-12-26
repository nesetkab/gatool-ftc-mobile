import moment from "moment";
import { matchHasPostedResult } from "./playoffReserveEdits";
import { getPlayoffScheduleRowStyles } from "./frcPlayoffSchedule";

const list = (schedule) => schedule?.schedule?.schedule ?? schedule?.schedule ?? [];

/**
 * The bracket number, with +1 for a tiebreaker, the way the bracket shows it.
 * matchNumber cannot be used: the loader turns it into the position in the list.
 */
function playoffCode(matches, index) {
  const { series } = matches[index];
  if (series == null) return `M${index + 1}`;
  const replays = matches.slice(0, index).filter((match) => match.series === series).length;
  return `M${series}${replays ? `+${replays}` : ""}`;
}

/** Bonus ranking points an alliance earned, as short codes: swarmRP is S, pollinator1RP is P1. */
export function earnedBonuses(rankPoints) {
  return Object.entries(rankPoints ?? {})
    .filter(([, earned]) => earned === true)
    .map(([key]) => {
      const name = key.replace(/(BonusAchieved|Achieved|RP)$/, "");
      return name.charAt(0).toUpperCase() + (name.match(/\d+$/)?.[0] ?? "");
    });
}

export function winnerOf(match, ftcMode, isPlayoff) {
  if (!matchHasPostedResult(match)) return null;
  // Playoff ties are broken by the rules, so ask the bracket code who won.
  if (isPlayoff) return getPlayoffScheduleRowStyles(match, ftcMode).winnerStyle;
  const red = Number(match.scoreRedFinal);
  const blue = Number(match.scoreBlueFinal);
  if (red === blue) return "tie";
  return red > blue ? "red" : "blue";
}

/** Same rule as Announce: practice leads until 20 minutes before the first qual. */
function practiceIsLive(practice, quals, hidePracticeSchedule, now) {
  if (practice.length === 0) return false;
  if (quals.length === 0) return true;
  return (
    !hidePracticeSchedule &&
    moment(now).isBefore(moment(quals[0].startTime).subtract(20, "minutes"))
  );
}

/**
 * One flat list of matches for the phone schedule. `value` is the position
 * Announce uses, so it can go straight to setMatchFromMenu. Practice matches
 * that Announce no longer offers get a null value.
 */
export function buildScheduleRows({
  practiceSchedule,
  qualSchedule,
  offlinePlayoffSchedule,
  playoffSchedule,
  hidePracticeSchedule,
  ftcMode,
  now,
}) {
  const practice = list(practiceSchedule);
  const quals = list(qualSchedule);
  const live = practiceIsLive(practice, quals, hidePracticeSchedule, now);
  const sections = [
    { section: "Practice", prefix: "P", matches: live || !hidePracticeSchedule ? practice : [], linked: live },
    { section: "Playoffs", prefix: "M", matches: list(offlinePlayoffSchedule), linked: true },
    { section: "Qualification", prefix: "Q", matches: quals, linked: true },
    { section: "Playoffs", prefix: "M", matches: list(playoffSchedule), linked: true },
  ];
  let position = 0;
  return sections.flatMap(({ section, prefix, matches, linked }) =>
    matches.map((match, index) => {
      if (linked) position += 1;
      const side = (color) =>
        (match.teams ?? [])
          .filter((team) => team.station?.startsWith(color) && team.teamNumber)
          .sort((a, b) => a.station.localeCompare(b.station))
          .map((team) => team.teamNumber);
      const isPlayoff = section === "Playoffs";
      return {
        key: `${section}-${index}`,
        value: linked ? position : null,
        section,
        code: isPlayoff ? playoffCode(matches, index) : `${prefix}${match.matchNumber ?? index + 1}`,
        match,
        red: side("Red"),
        blue: side("Blue"),
        played: matchHasPostedResult(match),
        winner: winnerOf(match, ftcMode, isPlayoff),
      };
    })
  );
}

export function filterScheduleRows(rows, { show = "all", team = "" } = {}) {
  const wanted = team.trim().toLowerCase();
  return rows.filter((row) => {
    if (show === "upcoming" && row.played) return false;
    if (show === "played" && !row.played) return false;
    if (!wanted) return true;
    return [...row.red, ...row.blue].some((number) =>
      String(number).toLowerCase().startsWith(wanted)
    );
  });
}
