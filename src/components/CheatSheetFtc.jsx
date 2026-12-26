import { useState } from "react";
import { commonFoulsFTC } from "../data/foulsFTC";
import FoulRows from "./mobile/FoulRows";
import { checkedThrough, manualUrl, scoring, terms } from "../data/biobuzz";

function Sections({ sections, className }) {
  return (
    <div className={className}>
      {sections.map(({ title, rows, note }) => (
        <section key={title}>
          <h2>{title}</h2>
          <dl>
            {rows.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {note && <p>{note}</p>}
        </section>
      ))}
    </div>
  );
}

export const GameTerms = () => <Sections sections={terms} className="m-terms" />;

/** Top view from the audience side. Places are scaled from the cheat sheet drawing. */
function FieldMap() {
  const flowers = [
    { x: 141, y: 10, label: [152, 26, "start"] },
    { x: 298, y: 90, label: [288, 94, "end"] },
    { x: 62, y: 168, label: [73, 172, "start"] },
    { x: 220, y: 246, label: [209, 237, "end"] },
  ];
  return (
    <svg
      className="m-map"
      viewBox="0 0 360 280"
      role="img"
      aria-label="Field from above. Red alliance on the left, blue on the right, hives in the middle, a flower on each wall."
    >
      <rect className="red-tint" x="4" y="49" width="58" height="159" />
      <rect className="blue-tint" x="298" y="49" width="58" height="159" />
      <rect className="floor" x="62" y="10" width="236" height="236" />
      {[1, 2, 3, 4, 5].map((n) => (
        <path
          key={n}
          className="tile"
          d={`M${62 + (n * 236) / 6} 10v236M62 ${10 + (n * 236) / 6}h236`}
        />
      ))}
      <rect className="red" x="62" y="52" width="19" height="36" />
      <rect className="blue" x="279" y="169" width="19" height="36" />
      <rect className="red" x="62" y="240" width="39" height="6" />
      <rect className="blue" x="259" y="10" width="39" height="6" />
      <rect className="red" x="143" y="88" width="34" height="74" rx="4" />
      <rect className="blue" x="184" y="96" width="34" height="74" rx="4" />
      {flowers.map(({ x, y, label: [labelX, labelY, anchor] }) => (
        <g key={`${x}-${y}`}>
          <circle className="flower" cx={x} cy={y} r="7" />
          <text x={labelX} y={labelY} textAnchor={anchor}>Flower</text>
        </g>
      ))}
      <text x="33" y="126" textAnchor="middle">Red</text>
      <text x="33" y="140" textAnchor="middle">alliance</text>
      <text x="327" y="126" textAnchor="middle">Blue</text>
      <text x="327" y="140" textAnchor="middle">alliance</text>
      <text x="86" y="67">Loading</text>
      <text x="86" y="81">zone</text>
      <text x="274" y="184" textAnchor="end">Loading</text>
      <text x="274" y="198" textAnchor="end">zone</text>
      <text x="66" y="234">Garden</text>
      <text x="294" y="30" textAnchor="end">Garden</text>
      <text className="on-color" x="160" y="129" textAnchor="middle">Hive</text>
      <text className="on-color" x="201" y="137" textAnchor="middle">Hive</text>
      <text x="180" y="270" textAnchor="middle">Audience</text>
    </svg>
  );
}

const panels = {
  Scoring: () => <Sections sections={scoring} className="m-points" />,
  Fouls: () => <FoulRows fouls={commonFoulsFTC} />,
  Terms: GameTerms,
  Field: FieldMap,
};

/** The FTC cheat sheet as text, so it fits a phone and nothing is cut off. */
export default function CheatSheetFtc() {
  const [shown, setShown] = useState("Scoring");
  const Panel = panels[shown];
  return (
    <div className="m-cheats">
      <div className="m-segments m-cheats-tabs" role="group" aria-label="Cheat sheet part">
        {Object.keys(panels).map((name) => (
          <button key={name} type="button" aria-pressed={shown === name} onClick={() => setShown(name)}>
            {name}
          </button>
        ))}
      </div>
      <Panel />
      <p className="m-cheats-source">
        BIOBUZZ <a href={manualUrl} target="_blank" rel="noreferrer">Competition Manual</a>, checked
        through {checkedThrough}.
      </p>
    </div>
  );
}
