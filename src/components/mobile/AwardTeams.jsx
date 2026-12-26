import { teamCity, teamField } from "../../utils/teamFacts";
import { formatTeamNumber } from "../../utils/teamNumberDisplay";

/** Numbers with names, so the announcer can find a team either way. */
export default function AwardTeams({ teams, search, onSearch, onPick, onSubmit, placeholder, remapNumberToString }) {
  return (
    <div className="m-list">
      <form className="m-toolbar" onSubmit={onSubmit}>
        <input
          id="filterControl"
          type="search"
          className="m-search m-search--wide"
          placeholder={placeholder}
          aria-label="Search teams"
          value={search}
          onChange={onSearch}
        />
      </form>
      {teams.length === 0 && <p className="m-empty">No teams match that search</p>}
      {teams.map((team) => (
        <button key={team.teamNumber} type="button" className="m-award-row" onClick={() => onPick(team)}>
          <span className="m-team-row-number">{formatTeamNumber(team.teamNumber, remapNumberToString)}</span>
          <span className="m-ranks-team">
            <span className="m-ranks-name">{teamField(team, "nameShort")}</span>
            <span className="m-quiet">{teamCity(team)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
