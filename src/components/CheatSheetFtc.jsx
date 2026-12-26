import { useState } from "react";
import { commonFoulsFTC } from "../data/foulsFTC";
import FoulRows from "./mobile/FoulRows";
import field from "../assets/biobuzz-field.webp";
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

const FieldMap = () => (
  <img
    className="m-map"
    src={field}
    width="1200"
    height="1200"
    alt="BIOBUZZ field from above, with the blue hive over the red hive in the middle and a flower on each wall."
  />
);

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
