import { round2 } from "../../utils/teamFacts";

// All zeros means nothing was loaded, or nothing was played. Neither is worth a row.
function record({ wins = 0, losses = 0, ties = 0 } = {}) {
  return wins + losses + ties > 0 ? `${wins}-${losses}-${ties}` : null;
}

function teamStats(team) {
  const power = team?.epa?.epa?.total_points?.mean;
  const threshold = team?.showRankThreshold ? team.rankThreshold : null;
  return [
    ["Avg RP", round2(team?.sortOrder1)],
    ["RP to climb", threshold?.needed > 0 ? threshold.needed : null],
    ["Record", record(team)],
    ["Season", record(team?.epa?.record)],
    ["Avg score", round2(team?.qualAverage)],
    ["High score", team?.highScore?.score],
    ["OPA", power >= 0 ? round2(power) : null],
  ].filter(([, value]) => value != null);
}

export default function TeamStats({ team }) {
  return (
    <dl className="m-stats">
      {teamStats(team).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
