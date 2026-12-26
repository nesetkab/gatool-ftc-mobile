const levels = [
  { suffix: "qual", label: "Qualification" },
  { suffix: "playoff", label: "Playoffs" },
];

const kinds = [
  { key: "overall", label: "Highest score" },
  { key: "penaltyFree", label: "No penalties in match" },
  { key: "TBAPenaltyFree", label: "No penalties to winner" },
  { key: "offsetting", label: "Offsetting penalties" },
  { key: "allianceContribution", label: "Score minus penalties" },
];

/** The same match often holds several records. Show it once, with all of them. */
export function groupRecords(highscores, prefix, suffix) {
  const groups = new Map();
  for (const { key, label } of kinds) {
    const record = highscores?.[`${prefix}${key}${suffix}`];
    if (record?.score == null) continue;
    const id = [record.eventName, record.matchName, record.alliance, record.score].join("|");
    if (!groups.has(id)) groups.set(id, { id, record, labels: [] });
    groups.get(id).labels.push(label);
  }
  return [...groups.values()];
}

/** High scores on a phone: one row for each match that holds a record. */
export default function PhoneStats({ sections, formatTeams }) {
  return (
    <div className="m-list m-page">
      {sections.map(({ title, highscores, prefix = "", eventName, actions }) => (
        <section key={title}>
          <h2 className="m-list-heading">{title}</h2>
          {actions}
          {levels.map(({ suffix, label }) => {
            const groups = groupRecords(highscores, prefix, suffix);
            if (groups.length === 0) return null;
            return (
              <div key={suffix}>
                <h3 className="m-record-level">{label}</h3>
                {groups.map(({ id, record, labels }) => (
                  <div key={id} className="m-record">
                    <span className="m-record-score">{record.score}</span>
                    <span className="m-record-text">
                      <b>{labels[0]}</b>
                      <span>{record.matchName}</span>
                      <span>
                        {record.alliance} alliance {formatTeams(record.allianceMembers)}
                      </span>
                      {labels.length > 1 && (
                        <span className="m-quiet">
                          Also: {labels.slice(1).join(", ").toLowerCase()}
                        </span>
                      )}
                      {eventName(record.eventName) && (
                        <span className="m-quiet">{eventName(record.eventName)}</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
