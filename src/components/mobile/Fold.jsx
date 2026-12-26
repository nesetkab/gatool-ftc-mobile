/** A closed section, for things that most people never need. */
export default function Fold({ title, hint, children }) {
  return (
    <details className="m-fold">
      <summary>
        <span className="m-fold-title">{title}</span>
        {hint && <span className="m-quiet">{hint}</span>}
      </summary>
      <div className="m-fold-body">{children}</div>
    </details>
  );
}

/** Existing settings rows keep their table markup. */
export function SettingRows({ children }) {
  return (
    <table className="m-settings">
      <tbody>{children}</tbody>
    </table>
  );
}
