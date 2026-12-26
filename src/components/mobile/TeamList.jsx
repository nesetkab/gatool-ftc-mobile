import { useState } from "react";
import RankBadge from "./RankBadge";
import { seasonText, teamCity, teamField } from "../../utils/teamFacts";
import { formatTeamNumber } from "../../utils/teamNumberDisplay";

function matchesSearch(team, search) {
  const wanted = search.trim().toLowerCase();
  if (!wanted) return true;
  return [String(team.teamNumber), teamField(team, "nameShort"), teamCity(team), teamField(team, "organization")]
    .some((text) => text.toLowerCase().includes(wanted));
}

export default function TeamList({
  teams,
  allianceCount,
  selectedYear,
  canEdit,
  onEdit,
  remapNumberToString,
}) {
  const [search, setSearch] = useState("");
  const visible = teams.filter((team) => matchesSearch(team, search));

  return (
    <div className="m-list">
      <div className="m-toolbar">
        <input
          type="search"
          className="m-search m-search--wide"
          placeholder="Search number, name, school or city"
          aria-label="Search teams"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      {visible.length === 0 && <p className="m-empty">No teams match that search</p>}
      {visible.map((team) => {
        const facts = [
          ["School", teamField(team, "organization")],
          ["Sponsors", teamField(team, "topSponsors")],
          ["Robot", teamField(team, "robotName")],
          ["Seasons", seasonText(team, selectedYear?.value)],
        ].filter(([, value]) => value);
        return (
          <details key={team.teamNumber} className="m-team-row">
            <summary>
              <span className="m-team-row-number">
                {formatTeamNumber(team.teamNumber, remapNumberToString)}
              </span>
              <span className="m-ranks-team">
                <span className="m-ranks-name">{teamField(team, "nameShort")}</span>
                <span className="m-quiet">{teamCity(team)}</span>
              </span>
              <RankBadge rank={team.rank} allianceCount={allianceCount} />
            </summary>
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {team.updates?.teamNotes && (
              <div
                className="m-team-notes teamNotes"
                dangerouslySetInnerHTML={{ __html: team.updates.teamNotes }}
              />
            )}
            {canEdit && (
              <button type="button" className="m-button" onClick={() => onEdit(team)}>
                Edit team {formatTeamNumber(team.teamNumber, remapNumberToString)}
              </button>
            )}
          </details>
        );
      })}
    </div>
  );
}
