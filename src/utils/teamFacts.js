import _ from "lodash";

export function ordinal(number) {
  const lastTwo = number % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${number}th`;
  return `${number}${{ 1: "st", 2: "nd", 3: "rd" }[number % 10] ?? "th"}`;
}

/** Community edits win over what FIRST has on file. */
export function teamField(team, name) {
  return team?.updates?.[`${name}Local`] || team?.[name] || "";
}

export function teamCity(team) {
  if (team?.updates?.cityStateLocal) return team.updates.cityStateLocal;
  return _.compact([
    team?.city,
    team?.stateProv,
    team?.country === "USA" ? null : team?.country,
  ]).join(", ");
}

export function seasonText(team, seasonYear) {
  if (!team?.rookieYear) return "";
  const skipped = Number(team?.updates?.teamYearsNoCompeteLocal) || 0;
  const seasons = 1 + Number(seasonYear) - Number(team.rookieYear) - skipped;
  if (!Number.isFinite(seasons) || seasons < 1) return `Since ${team.rookieYear}`;
  if (seasons === 1) return "Rookie season";
  return `Since ${team.rookieYear}, ${ordinal(seasons)} season`;
}

/** Awards from the last `years` seasons, newest and biggest first. */
export function recentAwards(team, { seasonYear, years = 3, showMinor = true } = {}) {
  const all = _.flatMap(_.values(team?.awards), (season) => season?.awards ?? []);
  const wanted = all.filter(
    (award) =>
      Number(award.year) > Number(seasonYear) - Number(years) &&
      (award.highlight || showMinor)
  );
  return _.orderBy(
    wanted,
    ["year", (award) => Boolean(award.highlight), "name"],
    ["desc", "desc", "asc"]
  );
}

/** FIRST sends some names with tags, like "<i>FIRST</i>® Leadership Award". */
export function plainName(name) {
  return typeof name === "string" ? name.replace(/<\/?[a-z][^>]*>/gi, "").trim() : name;
}

export function awardText(award, eventNames) {
  const event =
    eventNames?.[award.eventCode] || award.eventName || award.eventCode || award.code;
  return _.compact([event, plainName(award.name), plainName(award.person)]).join(": ");
}

export function round2(value) {
  const number = Number(value);
  return value == null || value === "" || !Number.isFinite(number)
    ? null
    : Math.floor(number * 100) / 100;
}
