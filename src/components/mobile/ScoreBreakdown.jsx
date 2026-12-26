import { useSettings } from "../../contexts/SettingsContext";
import useTeamNames from "../../hooks/useTeamNames";
import { useEventData } from "contexts/EventDataContext";
import { PhoneMatchHeader } from "./PhoneMatchControls";
import TeamNames from "./TeamNames";

function Value({ value, note, wins }) {
  return (
    <span className={`m-breakdown-value${wins ? " m-breakdown-value--more" : ""}`}>
      {value}
      {note && <small>{note}</small>}
    </span>
  );
}

/** One side per alliance, the names in the middle, the bigger number in bold. */
export default function ScoreBreakdown({ match, sections, ftcMode }) {
  const { swapScreen } = useSettings();
  const { remapNumberToString } = useEventData();
  const nameOf = useTeamNames();
  const teamsOf = (color) =>
    (match.teams ?? [])
      .filter(({ station, teamNumber }) => teamNumber && station?.toLowerCase().startsWith(color))
      .map(({ teamNumber }) => teamNumber);
  const colors = swapScreen ? ["red", "blue"] : ["blue", "red"];
  const inPlayoffs = match.scores.matchLevel !== "QUALIFICATION";
  return (
    <div className="m-breakdown">
      <PhoneMatchHeader
        matchDetails={match}
        inPlayoffs={inPlayoffs}
        ftcMode={ftcMode}
        actions={[]}
        blueFirst={!swapScreen}
        showClock={false}
      />
      <div className="m-breakdown-teams">
        {colors.map((color) => (
          <TeamNames key={color} teams={teamsOf(color)} color={color} nameOf={nameOf} remapNumberToString={remapNumberToString} />
        ))}
      </div>
      {sections.map(({ title, rows }) => (
        <section key={title} aria-label={title}>
          <h2>{title}</h2>
          {rows.map(([name, red, blue, options = {}]) => {
            const sides = [
              <Value key="blue" value={blue} note={options.blue} wins={blue > red} />,
              <Value key="red" value={red} note={options.red} wins={red > blue} />,
            ];
            if (swapScreen) sides.reverse();
            return (
              <div key={name} className={`m-breakdown-row${options.total ? " m-breakdown-row--total" : ""}`}>
                {sides[0]}
                <span>{name}</span>
                {sides[1]}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
