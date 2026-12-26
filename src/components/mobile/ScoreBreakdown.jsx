import { useSettings } from "../../contexts/SettingsContext";
import { PhoneMatchHeader } from "./PhoneMatchControls";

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
