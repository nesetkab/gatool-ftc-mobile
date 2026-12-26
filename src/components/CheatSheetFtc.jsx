import { Fragment, useState } from "react";
import { commonFoulsFTC } from "../data/foulsFTC";
import GameIcon from "./mobile/GameIcon";
import FoulRows from "./mobile/FoulRows";
import field from "../assets/biobuzz-field.webp";
import { checkedThrough, manualUrl, scoring, terms } from "../data/biobuzz";

/** Points as pictures: what it looks like, what it is worth, what it is called. */
const Scoring = () =>
  scoring.map(({ title, tiles, note }) => (
    <section key={title} className="m-tiles-section">
      <h2>{title}</h2>
      <div className="m-tiles">
        {tiles.map(([icon, name, value, small]) => (
          <div key={name} className="m-game-tile">
            <GameIcon name={icon} />
            <b className="m-game-value">{value}</b>
            <span>{name}</span>
            {small && <small>{small}</small>}
          </div>
        ))}
      </div>
      {note && <p>{note}</p>}
    </section>
  ));

/** A picture and a name. The words come up when one is tapped. */
export function GameTerms() {
  const [open, setOpen] = useState(null);
  const sections = terms.map(({ title, tiles }) => (
    <section key={title} className="m-tiles-section">
      <h2>{title}</h2>
      <div className="m-tiles">
        {tiles.map(([icon, name, meaning]) => (
          <Fragment key={name}>
            <button
              type="button"
              className="m-game-tile"
              aria-expanded={open === name}
              onClick={() => setOpen(open === name ? null : name)}
            >
              <GameIcon name={icon} />
              <span>{name}</span>
            </button>
            {open === name && <p className="m-game-meaning">{meaning}</p>}
          </Fragment>
        ))}
      </div>
    </section>
  ));
  return (
    <>
      <p className="m-tiles-hint">Tap one to see what it means.</p>
      {sections}
    </>
  );
}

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
  Scoring,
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
