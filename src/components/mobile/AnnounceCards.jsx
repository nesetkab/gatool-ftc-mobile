import { Fragment, useState } from "react";
import _ from "lodash";
import TeamNumber from "../TeamNumber";
import RankBadge from "./RankBadge";
import { useSettings } from "../../contexts/SettingsContext";
import {
  awardText,
  recentAwards,
  seasonText,
  teamCity,
  teamField,
} from "../../utils/teamFacts";

const AWARDS_SHOWN = 4;
// Settings that were never touched are stored as null and count as on.
const isOn = (setting) => setting ?? true;

function Awards({ awards, eventNames }) {
  const [showAll, setShowAll] = useState(false);
  if (awards.length === 0) return null;
  const shown = showAll ? awards : awards.slice(0, AWARDS_SHOWN);
  return (
    <div className="m-awards">
      <ul>
        {shown.map((award, index) => (
          <li
            key={`${award.year}-${award.eventCode}-${award.name}-${index}`}
            className={award.highlight ? "m-award--big" : undefined}
          >
            <span className="m-award-year">{award.year}</span>
            <span>{awardText(award, eventNames)}</span>
          </li>
        ))}
      </ul>
      {awards.length > AWARDS_SHOWN && (
        <button type="button" className="m-button" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer awards" : `Show all ${awards.length} awards`}
        </button>
      )}
    </div>
  );
}

function honorText(honor) {
  const names = { chairmans: "Chairman's Award", impact: "FIRST Impact Award" };
  return _.compact([honor.year, names[honor.type] ?? "Winner", honor.challenge]).join(" ");
}

function Honors({ team, atChamps, showChampsStats }) {
  const champs = team.champsAppearances;
  const years = champs?.champsAppearancesYears ?? [];
  const lines = [
    ...(team.hallOfFame ?? []).map(honorText),
    atChamps &&
      showChampsStats &&
      champs?.champsAppearances > 0 &&
      `Champs appearances: ${champs.champsAppearances}${years.length ? ` (${years.join(", ")})` : ""}`,
    team.qualifiedFirstCmp && !atChamps && "Qualified for World Champs",
  ].filter(Boolean);
  return lines.map((line) => (
    <p key={line} className="m-team-honor">
      {line}
    </p>
  ));
}

function RobotAndSponsors({ team, atChamps, settings }) {
  const robot = teamField(team, "robotName");
  const motto = team.updates?.teamMottoLocal;
  const sponsors = teamField(team, atChamps ? "topSponsor" : "topSponsors");
  // Auto-hide drops sponsors once a team has a rank, because they were already read out.
  const showSponsors =
    settings.showSponsors || (isOn(settings.autoHideSponsors) && !team.rank);
  return (
    <>
      {robot && (
        <p>
          Robot: <b>{robot}</b>
        </p>
      )}
      {motto && isOn(settings.showMottoes) && <p className="m-team-motto">{motto}</p>}
      {sponsors && showSponsors && (
        <p>
          <span className="m-quiet">Sponsors: </span>
          {sponsors}
        </p>
      )}
    </>
  );
}

export function AnnounceCard({
  color,
  team,
  inPlayoffs,
  showRank,
  allianceCount,
  selectedYear,
  selectedEvent,
  eventNames,
  remapNumberToString,
  action = null,
  children = null,
}) {
  const settings = useSettings();
  const champLevel = selectedEvent?.value?.champLevel;
  const atChamps = ["CHAMPS", "CMPDIV", "CMPSUB"].includes(champLevel);
  const awards = isOn(settings.showAwards)
    ? recentAwards(team, {
        seasonYear: selectedYear?.value,
        years: settings.awardsMenu?.value ?? 3,
        showMinor: isOn(settings.showMinorAwards),
      })
    : [];

  return (
    <article className={`m-team m-team--${color}`}>
      <header className="m-team-head">
        <span className="m-team-number">
          <TeamNumber teamNumber={team.teamNumber} remapNumberToString={remapNumberToString} />
        </span>
        {team.updates?.sayNumber && <span className="m-team-say">{team.updates.sayNumber}</span>}
        {showRank && <RankBadge rank={team.rank} allianceCount={allianceCount} label="Rank " />}
        {action}
      </header>
      <div className="m-team-body">
        <h2 className="m-team-name">{teamField(team, "nameShort")}</h2>
        <p className="m-team-org">{teamField(team, "organization")}</p>
        <p>{teamCity(team)}</p>
        <p className="m-quiet">{seasonText(team, selectedYear?.value)}</p>
        {inPlayoffs && team.alliance && (
          <p className="m-team-alliance">{_.compact([team.alliance, team.allianceRole]).join(", ")}</p>
        )}
        <RobotAndSponsors team={team} atChamps={atChamps} settings={settings} />
        <Honors team={team} atChamps={atChamps} showChampsStats={settings.showChampsStats} />
        {children}
        <Awards awards={awards} eventNames={eventNames} />
        {isOn(settings.showNotesAnnounce) && team.updates?.teamNotesLocal && (
          <div
            className="m-team-notes teamNotes"
            dangerouslySetInnerHTML={{ __html: team.updates.teamNotesLocal }}
          />
        )}
      </div>
    </article>
  );
}

/** The four (or six) teams of a match, in the order they get read out. */
export default function AnnounceCards({ displayOrder, teamDetails, matchDetails, ...cardProps }) {
  return ["red", "blue"].map((color) => {
    const stations = displayOrder.filter((station) => station.toLowerCase().startsWith(color));
    const teams = stations.filter((station) => teamDetails[station]?.teamNumber > 0);
    return (
      <section key={color} className="m-alliance" aria-label={`${_.capitalize(color)} alliance`}>
        <p className={`m-alliance-name m-alliance-name--${color}`}>{_.capitalize(color)} alliance</p>
        {teams.length === 0 && <p className="m-empty">Teams not set yet</p>}
        {teams.map((station) => (
          <Fragment key={`${matchDetails?.description}-${station}`}>
            <AnnounceCard color={color} team={teamDetails[station]} {...cardProps} />
          </Fragment>
        ))}
      </section>
    );
  });
}
