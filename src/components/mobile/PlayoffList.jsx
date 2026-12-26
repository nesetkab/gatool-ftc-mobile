import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Megaphone } from "react-bootstrap-icons";
import { buildScheduleRows } from "../../utils/scheduleRows";
import { teamField } from "../../utils/teamFacts";
import { formatTeamNumber } from "../../utils/teamNumberDisplay";

/** "Upper Bracket  Round 1 Match 3 Tiebreaker" becomes "Upper bracket, round 1". */
export function roundName(description = "") {
  const round = description.match(/^(\w+) Bracket\s+Round (\d+)/i);
  if (round) {
    return round[1].toLowerCase() === "final" ? "Final" : `${round[1]} bracket, round ${round[2]}`;
  }
  return /final/i.test(description) ? "Final" : "Matches";
}

const members = (alliance) =>
  ["captain", "round1", "round2", "round3", "backup"]
    .map((role) => alliance[role])
    .filter(Boolean)
    .map((pick) => pick.teamNumber ?? pick);

const shortName = (name) => String(name ?? "").match(/\d+/)?.[0] ?? "?";

/** Wins and losses count each bracket match once, so a tied first try is not a loss. */
function recordOf(alliance, rows) {
  const decided = new Map();
  for (const row of rows) {
    if (row.winner === "red" || row.winner === "blue") decided.set(row.match.series ?? row.key, row);
  }
  const teams = members(alliance).map(String);
  let won = 0;
  let lost = 0;
  for (const row of decided.values()) {
    const side = ["red", "blue"].find((color) => row[color].some((team) => teams.includes(String(team))));
    if (side) row.winner === side ? (won += 1) : (lost += 1);
  }
  return `${won}-${lost}`;
}

function AllianceLine({ color, row, alliances, remapNumberToString }) {
  const teams = row[color];
  const lookup = teams.map((team) => alliances?.Lookup?.[`${remapNumberToString(team)}`]).find(Boolean);
  const score = color === "red" ? row.match.scoreRedFinal : row.match.scoreBlueFinal;
  return (
    <span className={`m-line m-line--${color}${row.winner === color ? " m-line--won" : ""}`}>
      <span className="m-line-teams">
        <b className="m-line-alliance">{lookup ? `A${shortName(lookup.alliance)}` : ""}</b>
        {teams.length === 0 && "TBD"}
        {teams.map((team) => (
          <span key={team}>{formatTeamNumber(team, remapNumberToString)}</span>
        ))}
      </span>
      {row.played && <span className="m-line-score">{score}</span>}
    </span>
  );
}

/** The bracket as a list. The drawing needs 900px, which no phone has. */
export default function PlayoffList({ schedules, alliances, teams, onAnnounce, remapNumberToString }) {
  const navigate = useNavigate();
  const rows = useMemo(
    () => buildScheduleRows(schedules).filter((row) => row.section === "Playoffs"),
    [schedules]
  );
  const nameOf = (number) =>
    teamField(teams.find((team) => String(team.teamNumber) === String(number)) ?? {}, "nameShort");

  return (
    <div className="m-list">
      {rows.length === 0 && <p className="m-empty">No playoff matches yet</p>}
      {rows.map((row, index) => {
        const heading = roundName(row.match.description);
        const isNew = index === 0 || heading !== roundName(rows[index - 1].match.description);
        return (
          <div key={row.key}>
            {isNew && <h2 className="m-list-heading">{heading}</h2>}
            <div className="m-match-row">
              <div className="m-match-main">
                <span className="m-line-when m-line-when--code"><b>{row.code}</b></span>
                <span className="m-line-sides">
                  <AllianceLine color="red" row={row} alliances={alliances} remapNumberToString={remapNumberToString} />
                  <AllianceLine color="blue" row={row} alliances={alliances} remapNumberToString={remapNumberToString} />
                </span>
              </div>
              {row.value != null && (
                <button
                  type="button"
                  className="m-icon-button"
                  aria-label={`Announce ${row.match.description}`}
                  onClick={() => {
                    onAnnounce({ value: row.value });
                    navigate("/announce");
                  }}
                >
                  <Megaphone aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        );
      })}
      {alliances?.alliances?.length > 0 && <h2 className="m-list-heading">Alliances</h2>}
      {alliances?.alliances?.map((alliance, index) => (
        <div key={alliance.name ?? index} className="m-alliance">
          <span className="m-rank m-rank--plain">{alliance.number ?? index + 1}</span>
          <span className="m-ranks-team">
            {members(alliance).map((number) => (
              <span key={number}>
                <b>{formatTeamNumber(number, remapNumberToString)}</b> {nameOf(number)}
              </span>
            ))}
          </span>
          {rows.some((row) => row.played) && (
            <span className="m-alliance-record">
              <span className="visually-hidden">Record </span>
              {recordOf(alliance, rows)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
