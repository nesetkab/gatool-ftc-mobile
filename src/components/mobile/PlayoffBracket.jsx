import { useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Megaphone } from "react-bootstrap-icons";
import { AllianceLine } from "./PlayoffList";

/**
 * Sorts the matches into lanes and rounds. Null when a match has no round, as
 * in formats without a double elimination bracket.
 */
export function bracketOf(rows) {
  const places = rows.map((row) => {
    const [, lane, round] = row.match.description?.match(/^(Upper|Lower|Final) Bracket\s+Round (\d+)/i) ?? [];
    return lane && { row, lane: lane.toLowerCase(), round: Number(round) };
  });
  if (places.length === 0 || places.some((place) => !place)) return null;
  const rounds = [...new Set(places.map(({ round }) => round))].sort((a, b) => a - b);
  return {
    rounds,
    cells: ["upper", "lower", "final"].flatMap((lane) =>
      rounds.map((round) => ({
        lane,
        round,
        rows: places.filter((place) => place.lane === lane && place.round === round).map(({ row }) => row),
      }))
    ).filter((cell) => cell.rows.length > 0),
  };
}

/** The bracket, one column for each round. It scrolls sideways, so the names have room. */
export default function PlayoffBracket({ bracket, alliances, nameOf, onAnnounce, remapNumberToString }) {
  const navigate = useNavigate();
  const scroller = useRef(null);
  const { rounds, cells } = bracket;
  const columnOf = (round) => rounds.indexOf(round) + 1;
  const next = cells.flatMap(({ round, rows }) => (rows.some((row) => !row.played) ? [round] : [])).sort((a, b) => a - b)[0];

  // Open at the round that is being played.
  useLayoutEffect(() => {
    const column = scroller.current?.querySelector(`[data-round="${next}"]`);
    if (column) scroller.current.scrollLeft = column.offsetLeft - 12;
  }, [next]);

  return (
    <div className="m-bracket" ref={scroller} role="group" aria-label="Playoff bracket">
      <div className="m-bracket-grid" style={{ "--rounds": rounds.length }}>
        {rounds.map((round) => (
          <h2 key={round} data-round={round} style={{ gridColumn: columnOf(round) }}>
            {cells.some((cell) => cell.lane === "final" && cell.round === round) ? "Final" : `Round ${round}`}
          </h2>
        ))}
        {["upper", "lower"].map((lane) => (
          <h3 key={lane} className={`m-bracket-lane m-bracket-lane--${lane}`}>
            <span>{lane === "upper" ? "Upper bracket" : "Lower bracket"}</span>
          </h3>
        ))}
        {cells.map(({ lane, round, rows }) => (
          <div key={`${lane}-${round}`} className={`m-bracket-cell m-bracket-cell--${lane}`} style={{ gridColumn: columnOf(round) }}>
            {rows.map((row) => (
              <div key={row.key} className="m-bracket-match">
                <div className="m-bracket-head">
                  <b>{row.code}</b>
                  {row.value != null && (
                    <button
                      type="button"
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
                {["red", "blue"].map((color) => (
                  <AllianceLine key={color} color={color} row={row} alliances={alliances} nameOf={nameOf} remapNumberToString={remapNumberToString} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
