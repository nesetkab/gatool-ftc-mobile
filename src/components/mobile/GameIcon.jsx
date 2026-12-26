/*
 * Small drawings for the cheat sheet, in the colors of the field picture.
 * Everything sits in a 64 by 64 box.
 */
const pollen = "#f9a800";
const petal = "#ffce70";
const steel = "#8a919c";
const red = "var(--m-red)";
const blue = "var(--m-blue)";
const ink = "#15171b";

function Ball({ x, y, r = 9, color = pollen }) {
  const dot = r * 0.17;
  const at = r * 0.52;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke={ink} strokeWidth={1.6} />
      {[[0, 0], [at, 0], [-at, 0], [0, at], [0, -at]].map(([dx, dy]) => (
        <circle key={`${dx},${dy}`} cx={x + dx} cy={y + dy} r={dot} fill={ink} />
      ))}
    </g>
  );
}

/** From above, driving to the right. */
function Robot({ x, y, size = 24, color = steel, ghost = false }) {
  const half = size / 2;
  if (ghost) {
    return (
      <rect x={x - half} y={y - half} width={size} height={size} rx={4} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" opacity={0.5} />
    );
  }
  return (
    <g>
      <rect x={x - half + 2} y={y - half - 3} width={size - 4} height={size + 6} rx={2} fill={ink} />
      <rect x={x - half} y={y - half} width={size} height={size} rx={4} fill={color} />
      {size > 15 && <path d={`M${x - 3} ${y - 5}l6 5l-6 5`} fill="none" stroke="#fff" strokeWidth={2.5} />}
    </g>
  );
}

function Arrow({ d, head, color = "currentColor" }) {
  return <path d={`${d}${head}`} fill="none" stroke={color} strokeWidth={3.5} />;
}

/** Side view: a seesaw with an open box on each end, one up and one down. */
function Hive({ cell = steel, faint = false }) {
  return (
    <g>
      <g opacity={faint ? 0.35 : 1}>
        <path d="M32 34L22 58h20z" fill="none" stroke={steel} strokeWidth={3} />
        <g transform="rotate(-16 32 34)">
          <path d="M12 34h40" stroke={petal} strokeWidth={5} />
          <path d="M4 48V34h16v14" fill="none" stroke={steel} strokeWidth={4} />
        </g>
      </g>
      <g transform="rotate(-16 32 34)">
        <path d="M44 20v14h16V20" fill="none" stroke={cell} strokeWidth={4} />
      </g>
    </g>
  );
}

const TipArrow = () => <Arrow d="M50 12A24 24 0 0 0 16 14" head="M15 5l0 10l10 0" />;

/** The taped box, with the wall on its right. */
const Zone = ({ children, x = 0 }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M52 13H12v38h40" fill="none" stroke={red} strokeWidth={5} />
    <Wall x={52} />
    {children}
  </g>
);

const Wall = ({ x }) => <path d={`M${x} 6v52`} stroke="currentColor" strokeWidth={4} />;

/** A tube with pollen, blue, pollen, red. The arrow shows which ball counts. */
function Tube({ arrowAt, color }) {
  return (
    <g>
      <path d="M12 6v54h24V6" fill="none" stroke={petal} strokeWidth={4} />
      <Ball x={24} y={50} r={7} />
      <Ball x={24} y={37} r={7.5} color={blue} />
      <Ball x={24} y={24} r={7} />
      <Ball x={24} y={11} r={7.5} color={red} />
      <Arrow d={`M60 ${arrowAt}H43`} head={`M50 ${arrowAt - 7}l-7 7l7 7`} color={color} />
    </g>
  );
}

const Person = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill="currentColor" stroke="none">
    <circle cx={0} cy={-9} r={6} />
    <path d="M-10 12a10 11 0 0 1 20 0z" />
  </g>
);

const Label = ({ x, y, size = 20, children }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill="currentColor" stroke="none">
    {children}
  </text>
);

const Card = ({ color }) => (
  <rect x={19} y={10} width={28} height={42} rx={4} fill={color} stroke={ink} strokeWidth={2} transform="rotate(10 32 32)" />
);

const Sign = ({ color, marks }) => (
  <g>
    <path d="M32 8L60 56H4z" fill={color} stroke={ink} strokeWidth={2} />
    {marks.map((x) => (
      <g key={x} fill={ink} stroke="none">
        <rect x={x - 2.5} y={26} width={5} height={15} rx={2} />
        <circle cx={x} cy={48} r={3} />
      </g>
    ))}
  </g>
);

const drawings = {
  pollen: <Ball x={32} y={32} r={19} />,
  nectar: (
    <>
      <Ball x={21} y={24} r={17} color={red} />
      <Ball x={42} y={42} r={17} color={blue} />
    </>
  ),
  hive: <Hive />,
  cell: (
    <>
      <Hive cell={red} faint />
      <Ball x={47} y={15} r={6.5} />
    </>
  ),
  flower: (
    <>
      <path d="M32 5L56 18v28L32 59L8 46V18z" fill={petal} stroke={ink} strokeWidth={2} />
      <circle cx={32} cy={32} r={17} fill={ink} />
      <Ball x={32} y={32} r={12} />
    </>
  ),
  garden: (
    <>
      <path d="M8 6v52h50" fill="none" stroke="currentColor" strokeWidth={4} />
      <path d="M19 6v48" stroke={red} strokeWidth={14} strokeLinecap="butt" />
      <Ball x={19} y={46} r={6} />
      <Ball x={19} y={33} r={6} />
    </>
  ),
  zone: <Zone />,
  tip: (
    <>
      <g transform="translate(0 4)"><Hive /></g>
      <TipArrow />
    </>
  ),
  leave: (
    <>
      <Wall x={5} />
      <Robot x={19} y={32} size={20} ghost />
      <Robot x={50} y={32} size={20} />
      <Arrow d="M12 52h22" head="M28 46l6 6l-6 6" />
    </>
  ),
  park: (
    <Zone>
      <Robot x={32} y={32} size={22} />
    </Zone>
  ),
  own: <Tube arrowAt={11} color={red} />,
  lowest: <Tube arrowAt={37} color={blue} />,
  pin: (
    <>
      <Wall x={60} />
      <Robot x={44} y={32} size={22} color={blue} />
      <Robot x={18} y={32} size={22} color={red} />
    </>
  ),
  swarm: (
    <Zone>
      <Robot x={24} y={32} size={14} />
      <Robot x={41} y={32} size={14} />
    </Zone>
  ),
  tips4: (
    <>
      <g transform="translate(-3 -2) scale(.8)"><Hive /></g>
      <Label x={48} y={60}>x4</Label>
    </>
  ),
  tips7: (
    <>
      <g transform="translate(-3 -2) scale(.8)"><Hive /></g>
      <Label x={48} y={60}>x7</Label>
    </>
  ),
  podium: (
    <g stroke="none">
      <path d="M23 18h18v40H23z" fill="#ffc233" />
      <path d="M4 32h17v26H4z" fill={steel} />
      <path d="M43 40h17v18H43z" fill="#c98645" />
      <Label x={32} y={14} size={16}>1</Label>
    </g>
  ),
  surrogate: (
    <>
      <Robot x={24} y={36} size={28} />
      <Label x={52} y={24}>+1</Label>
    </>
  ),
  team: (
    <>
      <Person x={18} y={20} scale={0.85} />
      <Person x={46} y={20} scale={0.85} />
      <Person x={18} y={48} scale={0.85} />
      <Person x={46} y={48} scale={0.85} />
    </>
  ),
  human: (
    <>
      <Person x={24} y={34} scale={1.7} />
      <Ball x={51} y={36} r={10} color={red} />
    </>
  ),
  yellowCard: <Card color="#ffd34d" />,
  redCard: <Card color={red} />,
  disabled: (
    <>
      <Robot x={32} y={32} size={26} />
      <circle cx={32} cy={32} r={26} fill="none" stroke={red} strokeWidth={5} />
      <path d="M14 14l36 36" stroke={red} strokeWidth={5} />
    </>
  ),
  win: (
    <>
      <path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#ffc233" stroke={ink} strokeWidth={2} />
      <path d="M18 12H8a10 12 0 0 0 12 14M46 12h10a10 12 0 0 1-12 14" fill="none" stroke="#ffc233" strokeWidth={4} />
      <path d="M32 36v12M20 54h24" stroke="#ffc233" strokeWidth={6} />
    </>
  ),
  tie: (
    <g stroke="none">
      <rect x={6} y={14} width={23} height={36} rx={5} fill={blue} />
      <rect x={35} y={14} width={23} height={36} rx={5} fill={red} />
      <path d="M12 28h11v3H12zM12 34h11v3H12zM41 28h11v3H41zM41 34h11v3H41z" fill="#fff" />
    </g>
  ),
  minor: <Sign color="#ffd34d" marks={[32]} />,
  major: <Sign color="#f0565c" marks={[26, 38]} />,
  auto: (
    <>
      <Robot x={32} y={32} size={24} />
      <Arrow d="M10 40A24 24 0 0 1 32 8" head="M24 2l8 6l-7 7" />
      <Arrow d="M54 24A24 24 0 0 1 32 56" head="M40 62l-8 -6l7 -7" />
    </>
  ),
  controller: (
    <>
      <path d="M20 18h24c11 0 16 10 16 22c0 11-10 11-14 3l-2-3H20l-2 3c-4 8-14 8-14-3c0-12 5-22 16-22z" fill={steel} />
      <path d="M20 24v10M15 29h10" stroke="#fff" strokeWidth={3} />
      <circle cx={41} cy={33} r={3} fill="#fff" />
      <circle cx={47} cy={26} r={3} fill="#fff" />
    </>
  ),
  train: (
    <>
      <path d="M10 26h30v20H10z" fill={steel} />
      <path d="M36 14h18v32H36z" fill={steel} />
      <path d="M41 20h8v9h-8z" fill="#fff" />
      <path d="M15 26V15h8v11" fill={steel} />
      <circle cx={19} cy={50} r={6} fill={ink} />
      <circle cx={33} cy={50} r={6} fill={ink} />
      <circle cx={48} cy={50} r={6} fill={ink} />
      <path d="M12 9q4-6 8-2t9-2" fill="none" stroke="currentColor" strokeWidth={3} />
    </>
  ),
};

export const iconNames = Object.keys(drawings);

/** The name is always written below it, so screen readers can skip the drawing. */
export default function GameIcon({ name }) {
  return (
    <svg className="m-game-icon" viewBox="0 0 64 64" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      {drawings[name]}
    </svg>
  );
}
