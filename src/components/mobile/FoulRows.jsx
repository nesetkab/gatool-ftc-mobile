import { Children, isValidElement, useState } from "react";
import _ from "lodash";

const groups = [
  { card: "red", title: "Red card" },
  { card: "yellow", title: "Yellow card" },
  { card: null, title: "Other fouls" },
];

const textOf = (node) =>
  Children.toArray(node)
    .map((child) => (isValidElement(child) ? textOf(child.props.children) : String(child)))
    .join(" ");

/** The manual shouts its defined words: "ROBOTS on the FIELD". Easier to read without. */
export const calm = (text) =>
  text
    .replace(/\b(?!FIRST\b|INIT\b)[A-Z]{3,}\b/g, (word) => word.toLowerCase())
    .replace(/(^|[.:] )([a-z])/g, (match, before, letter) => before + letter.toUpperCase());

const calmName = (name) => calm(name.replace(/\.$/, ""));

const penalties = { major: "Major foul", minor: "Minor foul", verbal: "Warning first" };

function matches(foul, search) {
  const words = search.trim().toLowerCase().split(/\s+/);
  const haystack = `${foul.code} ${foul.name} ${textOf(foul.text)}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/**
 * Rules by name, not only by number. Without `onPick` a row unfolds in place
 * and shows the rule.
 */
export default function FoulRows({ fouls, onPick }) {
  const [search, setSearch] = useState("");
  const found = _.sortBy(fouls, "code").filter((foul) => matches(foul, search));
  const head = (foul) => (
    <>
      <span className={`m-foul-code m-foul-code--${foul.card ?? "plain"}`}>{foul.code}</span>
      <span className="m-foul-name">
        {calmName(foul.name)}
        {penalties[foul.level] && <small>{penalties[foul.level]}</small>}
      </span>
    </>
  );
  return (
    <div className="m-list m-fouls">
      <input
        type="search"
        className="m-search m-search--wide"
        placeholder="Search rules, such as pin or nectar"
        aria-label="Search rules"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {found.length === 0 && <p className="m-empty">No rules match that search</p>}
      {groups.map(({ card, title }) => {
        const rows = found.filter((foul) => (foul.card ?? null) === card);
        if (rows.length === 0) return null;
        return (
          <section key={title}>
            <h2 className="m-list-heading">{title}</h2>
            {rows.map((foul) =>
              onPick ? (
                <button key={foul.code} type="button" className="m-foul" onClick={() => onPick(foul)}>
                  {head(foul)}
                </button>
              ) : (
                <details key={foul.code} className="m-foul-details">
                  <summary className="m-foul">{head(foul)}</summary>
                  <div className="m-foul-text">
                    <p>{calm(textOf(foul.text))}</p>
                    <p>
                      <b>Penalty: </b>
                      {calm(textOf(foul.violation))}
                    </p>
                  </div>
                </details>
              )
            )}
          </section>
        );
      })}
    </div>
  );
}
