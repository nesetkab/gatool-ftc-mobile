import TeamNumber from "../TeamNumber";
import RankBadge from "./RankBadge";
import TeamStats from "./TeamStats";
import { useSettings } from "../../contexts/SettingsContext";
import { teamCity, teamField } from "../../utils/teamFacts";

const isOn = (setting) => setting ?? true;

/**
 * Two columns laid out like the field from the scoring table, the same order as
 * the desktop table, so all four robots fit on one phone screen.
 */
export default function PlayByPlayGrid({
  displayOrder,
  teamDetails,
  inPlayoffs,
  allianceCount,
  remapNumberToString,
}) {
  const settings = useSettings();
  const showStats = inPlayoffs ? settings.showQualsStats : isOn(settings.showQualsStatsQuals);
  // FTC quals have no third station. Show that row only when somebody is in it.
  const stations = displayOrder.filter(
    (station) => !station.endsWith("3") || ["Red3", "Blue3"].some((s) => teamDetails[s]?.teamNumber)
  );

  return (
    <div className="m-field">
      {stations.map((station) => {
        const team = teamDetails[station];
        const color = station.startsWith("Red") ? "red" : "blue";
        // Sideways, all four fit in one row. Keep each alliance together there.
        const isRight = station.slice(0, -1) !== displayOrder[0].slice(0, -1);
        const className = `m-robot m-robot--${color}${isRight ? " m-robot--right" : ""}`;
        if (!team?.teamNumber) {
          return (
            <div key={station} className={`${className} m-robot--empty`}>
              TBD
            </div>
          );
        }
        const robot = teamField(team, "robotName");
        const motto = team.updates?.teamMottoLocal;
        return (
          <article key={station} className={className}>
            <header className="m-robot-head">
              <span className="m-robot-number">
                <TeamNumber teamNumber={team.teamNumber} remapNumberToString={remapNumberToString} />
              </span>
              {showStats && <RankBadge rank={team.rank} allianceCount={allianceCount} label="#" />}
            </header>
            <h2 className="m-robot-name">{teamField(team, "nameShort")}</h2>
            {team.updates?.sayNumber && <p>{team.updates.sayNumber}</p>}
            {robot && <p className="m-robot-robot">{robot}</p>}
            <p>{teamCity(team)}</p>
            <p className="m-robot-org">{teamField(team, "organization")}</p>
            {motto && isOn(settings.showMottoes) && <p className="m-team-motto">{motto}</p>}
            {inPlayoffs && team.alliance && (
              <p className="m-team-alliance">
                {team.alliance}
                {team.allianceRole && <>, {team.allianceRole}</>}
              </p>
            )}
            {showStats && <TeamStats team={team} />}
            {isOn(settings.showNotes) && team.updates?.teamNotesLocal && (
              <div
                className="m-team-notes teamNotes"
                dangerouslySetInnerHTML={{ __html: team.updates.teamNotesLocal }}
              />
            )}
          </article>
        );
      })}
    </div>
  );
}
