import { formatTeamNumber } from "../../utils/teamNumberDisplay";

/** Each team with its name, one below the other. The number wears the alliance color. */
export default function TeamNames({ teams, color, nameOf, remapNumberToString }) {
  return (
    <span className={`m-names m-names--${color}`}>
      {teams.map((number) => (
        <span key={number} className="m-names-team">
          <b>{formatTeamNumber(number, remapNumberToString)}</b>
          <span>{nameOf(number)}</span>
        </span>
      ))}
    </span>
  );
}
