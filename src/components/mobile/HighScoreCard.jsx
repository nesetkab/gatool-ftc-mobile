import TeamNames from "./TeamNames";

/** The events that hold these records, to look up who the teams are. */
export const eventCodesOf = (...tables) =>
  tables.flatMap((table) => Object.values(table?.highscores ?? {}).map((record) => record?.eventCode)).filter(Boolean);

/** How much of the score came from penalties. */
function PenaltyNote({ points, takenOff, each }) {
  if (points == null) return null;
  if (points === 0) return <span className="m-quiet"> no penalty points</span>;
  const text = each ? `${points} each` : `${points} from penalties${takenOff ? " taken off" : ""}`;
  return <span className="m-record-penalty"> {text}</span>;
}

/** One record: the score, whose it is, the teams with their names, and where it was. */
export function RecordRow({ score, title, takenOff = false, record, nameOf, remapNumberToString, eventName }) {
  const teams = String(record.allianceMembers ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
  return (
    <div className="m-record">
      <span className="m-record-score">{score}</span>
      <span className="m-record-text">
        <span>
          <b>{title}</b>
          {!/^No penalties/.test(title) && <PenaltyNote points={record.penaltyPoints} takenOff={takenOff} each={/^Offsetting/.test(title)} />}
        </span>
        <TeamNames
          teams={teams}
          color={record.alliance?.toLowerCase()}
          nameOf={nameOf}
          remapNumberToString={remapNumberToString}
        />
        <span className="m-quiet">
          {[record.matchName?.replace(/\s+/g, " "), eventName].filter(Boolean).join(", ")}
        </span>
      </span>
    </div>
  );
}

const kinds = ["penaltyFree", "overall", "allianceContribution"];

/** The same match often holds all three records of a place. That is one line, not three. */
export function linesOf({ label, ...records }) {
  const lines = [];
  for (const kind of kinds) {
    const record = records[kind];
    if (record?.score == null) continue;
    const known = lines.some(
      (line) => line.record.score === record.score && line.record.matchName === record.matchName &&
        line.record.eventName === record.eventName
    );
    if (!known) lines.push({ id: `${label}-${kind}`, title: label, takenOff: kind === "allianceContribution", record });
  }
  return lines;
}

/** Every record worth a mention on Announce, from this event up to the world. */
export default function HighScoreCard({ sections, nameOf, remapNumberToString, eventName }) {
  const lines = sections.flatMap(linesOf);
  if (lines.length === 0) return null;
  return (
    <section className="m-card">
      <h2>High scores</h2>
      {lines.map(({ id, title, takenOff, record }) => (
        <RecordRow
          key={id}
          score={record.score}
          title={title}
          takenOff={takenOff}
          record={record}
          nameOf={nameOf}
          remapNumberToString={remapNumberToString}
          eventName={eventName(record.eventName)}
        />
      ))}
    </section>
  );
}
