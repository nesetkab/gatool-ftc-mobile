/** One record: the score, whose it is, the teams in their color, and where it was. */
export function RecordRow({ score, title, note, record, teams, eventName }) {
  const color = record.alliance?.toLowerCase();
  return (
    <div className="m-record">
      <span className="m-record-score">{score}</span>
      <span className="m-record-text">
        <span>
          <b>{title}</b>
          {note && <span className="m-quiet"> {note}</span>}
        </span>
        <span className={`m-record-teams${color ? ` m-record-teams--${color}` : ""}`}>
          {color && <span className="visually-hidden">{record.alliance} alliance </span>}
          {teams}
        </span>
        <span className="m-quiet">
          {[record.matchName?.replace(/\s+/g, " "), eventName].filter(Boolean).join(", ")}
        </span>
      </span>
    </div>
  );
}

const kinds = [
  { key: "penaltyFree", note: "without penalties" },
  { key: "overall", note: "with penalties" },
  { key: "allianceContribution", note: "minus penalties" },
];

/** The same match often holds all three records of a place. That is one line, not three. */
export function linesOf({ label, ...records }) {
  const lines = [];
  for (const { key, note } of kinds) {
    const record = records[key];
    if (record?.score == null) continue;
    const known = lines.find(
      (line) => line.record.score === record.score && line.record.matchName === record.matchName &&
        line.record.eventName === record.eventName
    );
    if (!known) lines.push({ id: `${label}-${key}`, title: label, note, record });
  }
  return lines.length === 1 ? [{ ...lines[0], note: null }] : lines;
}

/** Every record worth a mention on Announce, from this event up to the world. */
export default function HighScoreCard({ sections, formatTeams, eventName }) {
  const lines = sections.flatMap(linesOf);
  if (lines.length === 0) return null;
  return (
    <section className="m-card">
      <h2>High scores</h2>
      {lines.map(({ id, title, note, record }) => (
        <RecordRow
          key={id}
          score={record.score}
          title={title}
          note={note}
          record={record}
          teams={formatTeams(record.allianceMembers)}
          eventName={eventName(record.eventName)}
        />
      ))}
    </section>
  );
}
