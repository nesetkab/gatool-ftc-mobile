import { useEffect, useSyncExternalStore } from "react";
import localforage from "localforage";
import { useEventData } from "contexts/EventDataContext";
import { apiBaseUrl } from "../contextProviders/apiBase";
import { getApiBaseUrl, isFirstGlobalMode } from "../utils/programConstants";
import { teamField } from "../utils/teamFacts";

const key = "cache:teamNames";
const nothing = { season: null, events: [], names: {} };

// One store for the whole app. The app redraws often while it loads, and a
// request that belongs to a component would be cancelled each time.
let saved = nothing;
let loading = null;
const asked = new Set();
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function save(next) {
  saved = next;
  listeners.forEach((listener) => listener());
}

/** What the phone kept from last time. Storage that fails only costs a new request. */
function load() {
  loading ??= localforage
    .getItem(key)
    .then((text) => text && saved === nothing && save(JSON.parse(text)))
    .catch(() => {});
  return loading;
}

async function ask(season, year, code, ftcMode) {
  const id = `${season} ${code}`;
  if (asked.has(id)) return;
  asked.add(id);
  try {
    const answer = await fetch(`${getApiBaseUrl(ftcMode) ?? apiBaseUrl}${year}/teams?eventCode=${encodeURIComponent(code)}`);
    if (!answer.ok) throw new Error(answer.statusText);
    const { teams = [] } = await answer.json();
    const { events, names } = saved.season === season ? saved : nothing;
    save({
      season,
      events: [...events, code],
      names: { ...names, ...Object.fromEntries(teams.map((team) => [team.teamNumber, team.nameShort])) },
    });
    localforage.setItem(key, JSON.stringify(saved)).catch(() => {});
  } catch {
    // The number still shows. Ask again the next time a page needs it.
    asked.delete(id);
  }
}

/** Test seam: forgets every name. */
export function resetTeamNames() {
  saved = nothing;
  loading = null;
  asked.clear();
}

/**
 * Names by team number. Teams at this event are already loaded. A record often
 * belongs to a team somewhere else, so this gets the team list of each event in
 * `eventCodes` once and keeps the names for when there is no signal.
 */
export default function useTeamNames(eventCodes = []) {
  const { teamList, ftcMode, selectedYear } = useEventData();
  const all = useSyncExternalStore(subscribe, () => saved);
  const year = selectedYear?.value;
  const season = `${ftcMode ? "FTC" : "FRC"}${year}`;
  const names = all.season === season ? all.names : {};
  const wanted = isFirstGlobalMode(ftcMode) || !year ? "" : [...new Set(eventCodes)].filter(Boolean).join(" ");

  useEffect(() => {
    if (!wanted) return;
    load().then(() => {
      const known = saved.season === season ? saved.events : [];
      wanted.split(" ").filter((code) => !known.includes(code)).forEach((code) => ask(season, year, code, ftcMode));
    });
    // The mode is part of the season.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, season]);

  return (number) => {
    const here = teamList?.teams?.find((team) => String(team.teamNumber) === String(number));
    return teamField(here, "nameShort") || names[number] || "";
  };
}
