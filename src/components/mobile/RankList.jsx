import RankBadge from "./RankBadge";
import { formatTeamNumber } from "../../utils/teamNumberDisplay";
import { round2 } from "../../utils/teamFacts";

const sorts = [
  { value: "rank", label: "Rank" },
  { value: "teamNumber", label: "Team number" },
  { value: "-qualAverage", label: "Average score" },
  { value: "-epaVal", label: "OPA" },
];

export default function RankList({
  rows,
  sort,
  onSort,
  allianceCount,
  communityUpdates,
  EPA,
  remapNumberToString,
}) {
  const names = new Map(communityUpdates?.map((row) => [row.teamNumber, row.updates?.nameShortLocal]));
  const powers = new Map(EPA?.map?.((row) => [row.teamNumber, row.epa?.epa?.total_points?.mean]));

  return (
    <div className="m-list">
      <div className="m-toolbar">
        <label className="m-sort">
          Sort by
          <select value={sort || "rank"} onChange={(event) => onSort(event.target.value)}>
            {sort && !sorts.some((option) => option.value === sort) && (
              <option value={sort}>Custom</option>
            )}
            {sorts.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ol className="m-ranks">
        {rows.map((row) => {
          const power = powers.get(row.teamNumber);
          return (
            <li key={row.teamNumber}>
              <RankBadge rank={row.rank} allianceCount={allianceCount} />
              <span className="m-ranks-team">
                <span className="m-ranks-name">{names.get(row.teamNumber) || row.teamName}</span>
                <span className="m-quiet">
                  {formatTeamNumber(row.teamNumber, remapNumberToString)}
                  {row.dq > 0 && `, ${row.dq} DQ`}
                </span>
              </span>
              <dl>
                <div>
                  <dt>RP</dt>
                  <dd>{round2(row.sortOrder1)}</dd>
                </div>
                <div>
                  <dt>W-L-T</dt>
                  <dd>{`${row.wins}-${row.losses}-${row.ties}`}</dd>
                </div>
                <div>
                  <dt>Avg</dt>
                  <dd>{round2(row.qualAverage)}</dd>
                </div>
                <div>
                  <dt>OPA</dt>
                  <dd>{power >= 0 ? round2(power) : "TBD"}</dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
