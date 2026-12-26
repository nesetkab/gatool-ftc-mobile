import { Fragment, useState } from "react";
import { Download } from "react-bootstrap-icons";
import { commonFoulsFTC } from "../data/foulsFTC";
import GameIcon, { FlowerPicture } from "./mobile/GameIcon";
import FoulRows from "./mobile/FoulRows";
import field from "../assets/biobuzz-field.webp";
import { checkedThrough, manualUrl, scoring, terms } from "../data/biobuzz";

/** One example flower: red has the top nectar, blue has the bottom one. */
const FlowerExample = () => (
  <div className="m-flower-example" role="group" aria-label="How a flower scores">
    <FlowerPicture />
    <div className="m-flower-top">
      <b>8</b>
      <span>Top nectar owns the flower: 2 points for each of the 4 balls.</span>
    </div>
    <div className="m-flower-bottom">
      <b>5</b>
      <span>Bottom nectar bonus.</span>
    </div>
    <div className="m-flower-under">
      <b>0</b>
      <span>Below the middle ring.</span>
    </div>
  </div>
);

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
      {title === "Teleop" && <FlowerExample />}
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
            {open === name && (
              <div className="m-game-meaning">
                <p>{meaning}</p>
                {["flower", "top", "bottom"].includes(icon) && <FlowerExample />}
              </div>
            )}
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
export default function CheatSheetFtc({ onDownload }) {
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
      <button type="button" className="m-button m-cheats-download" onClick={onDownload}>
        <Download aria-hidden="true" />Download the Cheat Sheet
      </button>
      <p className="m-cheats-source">
        BIOBUZZ <a href={manualUrl} target="_blank" rel="noreferrer">Competition Manual</a>, checked
        through {checkedThrough}.
      </p>
    </div>
  );
}
