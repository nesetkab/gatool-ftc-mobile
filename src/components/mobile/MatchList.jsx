import { useMemo, useState } from "react";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { Megaphone } from "react-bootstrap-icons";
import { buildScheduleRows, earnedBonuses, filterScheduleRows } from "../../utils/scheduleRows";
import { formatTeamNumber } from "../../utils/teamNumberDisplay";

const filters = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "played", label: "Played" },
];

function AllianceLine({ color, teams, score, rankPoints, row, wanted, nameOf, remapNumberToString }) {
  const bonuses = earnedBonuses(rankPoints);
  return (
    <span
      className={`m-line m-line--${color}${row.winner === color ? " m-line--won" : ""}`}
    >
      <span className="m-line-teams">
        {teams.length === 0 && "TBD"}
        {teams.map((number) => (
          <span
            key={number}
            className={wanted && String(number).startsWith(wanted) ? "m-line-hit" : undefined}
          >
            {formatTeamNumber(number, remapNumberToString)}
            <small>{nameOf(number)}</small>
          </span>
        ))}
      </span>
      {row.played && (
        <span className="m-line-score">
          {bonuses.length > 0 && (
            <span className="m-line-bonus">
              <span className="visually-hidden">Bonus RP </span>
              {bonuses.join(" ")}
            </span>
          )}
          {score}
        </span>
      )}
    </span>
  );
}

export default function MatchList({ schedules, onOpenScores, onAnnounce, nameOf, remapNumberToString }) {
  const [show, setShow] = useState("all");
  const [team, setTeam] = useState("");
  const navigate = useNavigate();
  const rows = useMemo(() => buildScheduleRows(schedules), [schedules]);
  const visible = filterScheduleRows(rows, { show, team });

  return (
    <div className="m-list">
      <div className="m-toolbar">
        <div className="m-segments" role="group" aria-label="Show matches">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={show === value}
              onClick={() => setShow(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="search"
          inputMode="numeric"
          className="m-search"
          placeholder="Team #"
          aria-label="Filter by team number"
          value={team}
          onChange={(event) => setTeam(event.target.value)}
        />
      </div>
      {visible.length === 0 && (
        <p className="m-empty">
          {rows.length === 0 ? "No matches posted yet" : "No matches fit this filter"}
        </p>
      )}
      {visible.map((row, index) => {
        const { match } = row;
        const line = { row, wanted: team.trim(), nameOf, remapNumberToString };
        const start = match.actualStartTime || match.startTime;
        const details = (
          <>
            <span className="m-line-when">
              <b>{row.code}</b>
              <span>{start ? moment(start).format("h:mm a") : "No time"}</span>
              <span className="m-quiet">{start ? moment(start).format("ddd") : ""}</span>
            </span>
            <span className="m-line-sides">
              <AllianceLine color="red" teams={row.red} score={match.scoreRedFinal} rankPoints={match.redRP} {...line} />
              <AllianceLine color="blue" teams={row.blue} score={match.scoreBlueFinal} rankPoints={match.blueRP} {...line} />
            </span>
          </>
        );
        return (
          <div key={row.key}>
            {row.section !== visible[index - 1]?.section && (
              <h2 className="m-list-heading">{row.section}</h2>
            )}
            <div className="m-match-row">
              {row.played ? (
                <button
                  type="button"
                  className="m-match-main"
                  aria-label={`${match.description} score details`}
                  onClick={() => onOpenScores(match)}
                >
                  {details}
                </button>
              ) : (
                <div className="m-match-main">{details}</div>
              )}
              {row.value != null && (
                <button
                  type="button"
                  className="m-icon-button"
                  aria-label={`Announce ${match.description}`}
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
    </div>
  );
}
