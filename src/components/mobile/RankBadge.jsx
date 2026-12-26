/** Same bands as rankHighlight: first, picking teams, and the next two on the bubble. */
export function rankTone(rank, allianceCount) {
  const captains = allianceCount?.count ?? 8;
  if (rank === 1) return "first";
  if (rank <= captains) return "captain";
  if (rank <= captains + 2) return "bubble";
  return "plain";
}

export default function RankBadge({ rank, allianceCount, label = "" }) {
  if (!rank) return null;
  return (
    <span className={`m-rank m-rank--${rankTone(rank, allianceCount)}`}>
      {label}
      {rank}
    </span>
  );
}
