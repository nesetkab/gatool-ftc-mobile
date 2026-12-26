import moment from "moment";
import { useState } from "react";
import { useInterval } from "react-interval-hook";
import { CaretLeftFill, CaretRightFill, ChevronDown } from "react-bootstrap-icons";
import { useSettings } from "../../contexts/SettingsContext";
import { matchDelay, matchStatusText } from "../../utils/matchDelay";
import { matchHasPostedResult } from "../../utils/playoffReserveEdits";
import { winnerOf } from "../../utils/scheduleRows";

const resultWords = { red: "Red wins", blue: "Blue wins", tie: "Tie" };

function Score({ color, matchDetails }) {
  return (
    <span className={`m-score-side m-score-side--${color.toLowerCase()}`}>
      <span className="visually-hidden">{color} </span>
      {matchDetails[`score${color}Final`]}
    </span>
  );
}

/** Match name, how late it is running, and the score once it posts. */
export function PhoneMatchHeader({ matchDetails, adHocMode, inPlayoffs, ftcMode, actions, blueFirst, showClock = true }) {
  const { timeFormat } = useSettings();
  const [now, setNow] = useState(() => moment());
  useInterval(() => setNow(moment()), 1000);

  const posted = !adHocMode && matchHasPostedResult(matchDetails);
  const winner = posted ? winnerOf(matchDetails, ftcMode, inPlayoffs) : null;
  const [left, right] = blueFirst ? ["Blue", "Red"] : ["Red", "Blue"];
  const { level } = matchDelay(matchDetails, now);

  return (
    <div className="m-match">
      <div className="m-match-line">
        <h1 key={matchDetails?.description} className="m-match-title">
          {adHocMode ? "Test match" : matchDetails?.description ?? "No match"}
        </h1>
        {showClock && <time className="m-match-clock">{now.format(timeFormat.value)}</time>}
      </div>
      {!adHocMode && (
        <p className={`m-match-status m-match-status--${posted ? "done" : level}`}>
          {matchStatusText(matchDetails, now, timeFormat.value)}
        </p>
      )}
      {posted && (
        <div key={matchDetails.description} className="m-score">
          <Score color={left} matchDetails={matchDetails} />
          <span className="m-score-result">{resultWords[winner]}</span>
          <Score color={right} matchDetails={matchDetails} />
        </div>
      )}
      {actions.length > 0 && (
        <div className="m-match-actions">
          {actions.map(({ label, onClick }) => (
            <button key={label} type="button" className="m-button" onClick={onClick}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "Upper Bracket Round 1 Match 2" is too long for the match picker. */
export function shortMatchLabel(label) {
  return label
    .replace("Qualification", "Qual")
    .replace(/ Bracket\s+Round /, " R")
    .replace(" Match ", " M");
}

const optionText = ({ label, matchCompleted }) =>
  `${shortMatchLabel(label)}${matchCompleted ? ", played" : ""}`;

/** Previous, jump, next. Sits right above the tab bar so one thumb can reach it. */
export function PhoneMatchBar({ matchMenu, currentMatch, onPick, onPrevious, onNext }) {
  const position = matchMenu.findIndex((match) => match.value === currentMatch);
  return (
    <div className="m-matchbar">
      <button
        type="button"
        className="m-matchbar-step"
        aria-label="Previous match"
        disabled={position <= 0}
        onClick={onPrevious}
      >
        <CaretLeftFill aria-hidden="true" />
      </button>
      {/* The native select is invisible on top, so the phone's own picker still
          opens. Browsers do not let a select center its own text. */}
      <span className="m-matchbar-pick">
        <span className="m-matchbar-label" aria-hidden="true">
          {position >= 0 ? optionText(matchMenu[position]) : "Pick a match"}
        </span>
        <ChevronDown aria-hidden="true" />
        <select
          aria-label="Jump to match"
          value={currentMatch ?? ""}
          onChange={(event) =>
            onPick(matchMenu.find((match) => match.value === Number(event.target.value)))
          }
        >
          {matchMenu.map((match) => (
            <option key={match.value} value={match.value}>
              {optionText(match)}
            </option>
          ))}
        </select>
      </span>
      <button
        type="button"
        className="m-matchbar-step m-matchbar-step--next"
        aria-label="Next match"
        disabled={position === matchMenu.length - 1}
        onClick={onNext}
      >
        <CaretRightFill aria-hidden="true" />
      </button>
    </div>
  );
}
