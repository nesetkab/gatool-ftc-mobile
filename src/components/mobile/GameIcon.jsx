/*
 * Small drawings for the cheat sheet, in the colors of the field picture.
 * Everything sits in a 64 by 64 box.
 */
const pollen = "#f9a800";
const orange = "#e9a23b";
const green = "#3f9d49";
const gold = "#ffc233";
const steel = "#8a919c";
const red = "var(--m-red)";
const blue = "var(--m-blue)";
const ink = "#15171b";

/** A ball with holes, like the real ones. */
function Ball({ x, y, r = 9, color = pollen, faint = false }) {
  const holes = [0, 60, 120, 180, 240, 300].map((turn) => (turn * Math.PI) / 180);
  return (
    <g transform={`translate(${x} ${y})`} opacity={faint ? 0.3 : 1} stroke="none">
      <circle r={r} fill={color} />
      <g fill={ink} opacity={0.75}>
        <circle r={r * 0.17} />
        {holes.map((turn) => (
          <circle key={turn} cx={Math.cos(turn) * r * 0.58} cy={Math.sin(turn) * r * 0.58} r={r * 0.17} />
        ))}
      </g>
    </g>
  );
}

/** Faces the reader. About 32 wide and 36 high at scale 1. */
function Robot({ x, y, scale = 1, color = steel, off = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0-9v-6" stroke={color} strokeWidth={3} />
      <circle cy={-15.5} r={2.8} fill={off ? steel : pollen} />
      <rect x={-13} y={7} width={9} height={11} rx={3} fill="currentColor" />
      <rect x={4} y={7} width={9} height={11} rx={3} fill="currentColor" />
      <rect x={-16} y={-10} width={32} height={22} rx={6} fill={color} />
      <rect x={-11} y={-5} width={22} height={11} rx={5.5} fill={ink} />
      {off ? (
        <path d="M-7-1.5l4 4m0-4l-4 4M3-1.5l4 4m0-4l-4 4" stroke="#fff" strokeWidth={1.8} />
      ) : (
        <g className="m-mv-eyes" fill="#fff"><circle cx={-5} cy={0.5} r={2.4} /><circle cx={5} cy={0.5} r={2.4} /></g>
      )}
    </g>
  );
}

const Arrow = ({ d, color = "currentColor" }) => <path d={d} fill="none" stroke={color} strokeWidth={4.5} />;

/** Side view of a cell: clear, with a rim at each end. Corners go around from the inner top. */
const SideCell = ({ corners: [a, b, c, d] }) => (
  <g>
    <path d={`M${a}L${b}L${c}L${d}z`} fill={steel} fillOpacity={0.3} stroke={steel} strokeWidth={1.5} />
    <path d={`M${a}L${d}M${b}L${c}`} stroke={red} strokeWidth={5} />
  </g>
);

/** Side view, from figure 9-10 of the manual with shorter legs. */
const Hive = ({ tips = false }) => (
  <g>
    <path d="M35 31L18 60M35 31L52 60M13 60.5h44" fill="none" stroke={steel} strokeWidth={4} />
    <g className={tips ? "m-mv-tip" : undefined}>
      <path d="M14 46L27 38L35 31L48 27L59 20" fill="none" stroke={steel} strokeWidth={3.5} />
      <SideCell corners={["17 23", "5 30", "14 46", "26 39"]} />
      <SideCell corners={["38 11", "50 4", "59.5 20", "48 27"]} />
      <g className={tips ? "m-mv-ball" : undefined}><Ball x={48.5} y={16} r={5.5} /></g>
    </g>
    <circle cx={35} cy={31} r={3.5} fill="currentColor" />
  </g>
);

const Badge = ({ size = 18, children }) => (
  <g>
    <circle cx={49} cy={49} r={14} fill="var(--m-surface)" />
    <circle cx={49} cy={49} r={12} fill={ink} stroke="#fff" strokeWidth={1} />
    <text x={49} y={49 + size * 0.36} textAnchor="middle" fontSize={size} fontWeight="700" fill="#fff">{children}</text>
  </g>
);

const Tips = ({ count }) => (
  <>
    <g transform="translate(-2 1) scale(.92)"><Hive /></g>
    <Badge>{count}</Badge>
  </>
);

/** The taped box from above, open at the wall. */
const Zone = ({ children }) => (
  <g>
    <path d="M8 8h48v46H8z" fill={red} opacity={0.14} />
    <path d="M8 8v46h48V8" fill="none" stroke={red} strokeWidth={6} strokeLinecap="butt" />
    <path d="M3 7h58" stroke="currentColor" strokeWidth={5} />
    {children}
  </g>
);

/** Side view of a flower, from figure 9-12 of the manual. Balls count above the middle ring. */
const Flower = ({ ring = 51, base = 61, children }) => (
  <g>
    <path d={`M25 ${ring}V${base}M39 ${ring}V${base}`} stroke={steel} strokeWidth={2.5} />
    {children}
    <g strokeLinecap="butt">
      <path d={`M21 5V${ring}M43 5V${ring}`} stroke={green} strokeWidth={5} />
      <path d="M16 4.5h32" stroke={orange} strokeWidth={5} />
      <path d={`M16 ${ring}h32M14 ${base}h36`} stroke="currentColor" strokeWidth={4} />
    </g>
  </g>
);

const Person = ({ x, y, scale = 1, color = "currentColor" }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color} stroke="none">
    <circle cy={-9} r={7} />
    <path d="M-13 16V11a9 9 0 0 1 9-9h8a9 9 0 0 1 9 9v5z" />
  </g>
);

const Card = ({ color }) => (
  <rect x={18} y={9} width={28} height={46} rx={5} fill={color} transform="rotate(10 32 32)" />
);

const Sign = ({ color, marks, dark }) => (
  <g>
    <path d="M32 11L57 53H7z" fill={color} stroke={color} strokeWidth={8} />
    {marks.map((x) => (
      <g key={x} fill={dark ? ink : "#fff"} stroke="none">
        <rect x={x - 3} y={21} width={6} height={18} rx={3} />
        <circle cx={x} cy={47} r={3.4} />
      </g>
    ))}
  </g>
);

const drawings = {
  pollen: <Ball x={32} y={32} r={19} />,
  nectar: (
    <>
      <Ball x={21} y={24} r={19} color={blue} />
      <circle cx={43} cy={41} r={21.5} fill="var(--m-surface)" />
      <Ball x={43} y={41} r={19} color={red} />
    </>
  ),
  hive: <Hive />,
  cell: (
    <>
      <path d="M32 7L58 23V55H6V23z" fill={steel} opacity={0.25} />
      <Ball x={17} y={44} r={8} />
      <Ball x={47} y={44} r={8} />
      <Ball x={32} y={42} r={10} color={red} />
      <path d="M32 7L58 23V55H6V23z" fill="none" stroke={red} strokeWidth={6} />
    </>
  ),
  flower: (
    <Flower>
      {[41.5, 27.8, 14].map((y) => (
        <g key={y} className="m-mv-fall"><Ball x={32} y={y} r={7} /></g>
      ))}
    </Flower>
  ),
  garden: (
    <>
      <path d="M6 57h52" stroke={red} strokeWidth={8} strokeLinecap="butt" />
      <path d="M58 8v53" stroke="currentColor" strokeWidth={5} />
      <Ball x={15} y={43} r={9} />
      <Ball x={34} y={43} r={9} />
      <Ball x={24.5} y={26.5} r={9} />
    </>
  ),
  zone: <Zone />,
  tip: (
    <>
      <g transform="translate(4 7) scale(.88)"><Hive tips /></g>
      <g className="m-mv-cue"><Arrow d="M5 24A28 28 0 0 1 28 7M20 3l8.5 4l-4.5 8" /></g>
    </>
  ),
  leave: (
    <>
      <path d="M5 6v52" stroke="currentColor" strokeWidth={5} />
      <g className="m-mv-leave"><Robot x={42} y={24} scale={1.1} /></g>
      <Arrow d="M15 53h40M47 45l8 8l-8 8" color={pollen} />
    </>
  ),
  park: (
    <Zone>
      <g className="m-mv-park"><Robot x={32} y={32} scale={0.95} /></g>
    </Zone>
  ),
  top: (
    <Flower>
      <Ball x={32} y={41.5} r={7.5} color={blue} />
      <Ball x={32} y={28} r={6} />
      <Ball x={32} y={14.5} r={7.5} color={red} />
      <g className="m-mv-point"><Arrow d="M2 14.5h9M7 8.5l6 6l-6 6M62 14.5h-9M57 8.5l-6 6l6 6" color={red} /></g>
    </Flower>
  ),
  bottom: (
    <Flower>
      <Ball x={32} y={41.5} r={7.5} color={blue} />
      <Ball x={32} y={28} r={6} faint />
      <Ball x={32} y={14.5} r={7.5} color={red} faint />
      <g className="m-mv-point"><Arrow d="M2 41h9M7 35l6 6l-6 6M62 41h-9M57 35l-6 6l6 6" color={blue} /></g>
    </Flower>
  ),
  pin: (
    <>
      <path d="M61 8v48" stroke="currentColor" strokeWidth={5} />
      <Robot x={43} y={32} scale={0.86} color={blue} />
      <g className="m-mv-push"><Robot x={14.5} y={32} scale={0.86} color={red} /></g>
    </>
  ),
  swarm: (
    <>
      <Robot x={16.5} y={32} scale={0.92} />
      <Robot x={47.5} y={32} scale={0.92} />
    </>
  ),
  tips4: <Tips count={4} />,
  tips7: <Tips count={7} />,
  podium: (
    <g stroke="none">
      <path d="M22 16h20v42H22z" fill={gold} />
      <path d="M2 31h18v27H2z" fill={steel} />
      <path d="M44 39h18v19H44z" fill="#c98645" />
      <text x={32} y={38} textAnchor="middle" fontSize={20} fontWeight="700" fill={ink}>1</text>
    </g>
  ),
  surrogate: (
    <>
      <Robot x={25} y={28} scale={1.35} />
      <Badge size={14}>+1</Badge>
    </>
  ),
  team: (
    <>
      <Person x={14} y={29} scale={0.85} color={steel} />
      <Person x={50} y={29} scale={0.85} color={steel} />
      <circle cx={32} cy={24} r={13} fill="var(--m-surface)" />
      <path d="M13 60V46a14 14 0 0 1 14-14h10a14 14 0 0 1 14 14v14z" fill="var(--m-surface)" />
      <Person x={32} y={36} scale={1.2} />
    </>
  ),
  human: (
    <>
      <Person x={25} y={34} scale={1.6} />
      <circle cx={49} cy={46} r={14.5} fill="var(--m-surface)" />
      <Ball x={49} y={46} r={12} color={red} />
    </>
  ),
  yellowCard: <Card color="#ffd034" />,
  redCard: <Card color={red} />,
  disabled: <Robot x={32} y={30} scale={1.6} off />,
  win: (
    <g>
      <path d="M17 13H8c0 11 4 17 13 18M47 13h9c0 11-4 17-13 18" fill="none" stroke={gold} strokeWidth={5} />
      <path d="M16 7h32v15a16 16 0 0 1-32 0z" fill={gold} stroke={gold} strokeWidth={2} />
      <path d="M32 36v14" stroke={gold} strokeWidth={7} />
      <path d="M20 55h24" stroke={gold} strokeWidth={8} />
    </g>
  ),
  tie: (
    <g stroke="none">
      <path d="M30 6v52A26 26 0 0 1 30 6z" fill={blue} />
      <path d="M34 6v52A26 26 0 0 0 34 6z" fill={red} />
      <path d="M17 23h30v6H17zM17 35h30v6H17z" fill="#fff" />
    </g>
  ),
  minor: <Sign color="#ffd034" marks={[32]} dark />,
  major: <Sign color={red} marks={[26, 38]} />,
  auto: <Robot x={32} y={30} scale={1.6} />,
  controller: (
    <>
      <path d="M18 15h28c10 0 15 12 15 25c0 12-10 13-15 4l-3-5H21l-3 5c-5 9-15 8-15-4C3 27 8 15 18 15z" fill={steel} />
      <path d="M20 21v12M14 27h12" stroke="#fff" strokeWidth={4.5} />
      <g fill="#fff"><circle cx={39} cy={31} r={3.4} /><circle cx={47} cy={23} r={3.4} /></g>
    </>
  ),
  train: (
    <g className="m-mv-chug">
      <path d="M8 27h32v20H8z" fill={red} stroke={red} strokeWidth={3} />
      <path d="M38 13h18v34H38z" fill={red} stroke={red} strokeWidth={3} />
      <path d="M33 11h28" stroke="currentColor" strokeWidth={5} />
      <path d="M42 20h10v10H42z" fill="#fff" />
      <path d="M12 25V15h9v10" fill="currentColor" stroke="currentColor" strokeWidth={2} />
      <path className="m-mv-smoke" d="M8 6h5M19 6h5" stroke={steel} strokeWidth={4.5} />
      <g fill="currentColor"><circle cx={15} cy={51} r={7} /><circle cx={32} cy={51} r={7} /><circle cx={49} cy={51} r={7} /></g>
    </g>
  ),
};

export const iconNames = Object.keys(drawings);

/** One full flower. The ball under the middle ring does not count. */
export function FlowerPicture() {
  return (
    <svg className="m-flower-tube" viewBox="8 0 48 98" aria-hidden="true">
      <Flower ring={76} base={95}>
        {/* In the order that they drop. */}
        <g className="m-mv-fall"><Ball x={32} y={86} r={7} faint /></g>
        <g className="m-mv-fall"><Ball x={32} y={63} r={7} /></g>
        <g className="m-mv-fall"><Ball x={32} y={48} r={8} color={blue} /></g>
        <g className="m-mv-fall"><Ball x={32} y={33} r={7} /></g>
        <g className="m-mv-fall"><Ball x={32} y={18} r={8} color={red} /></g>
      </Flower>
    </svg>
  );
}

/** The name is always written below it, so screen readers can skip the drawing. */
export default function GameIcon({ name }) {
  return (
    <svg className="m-game-icon" viewBox="0 0 64 64" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      {drawings[name]}
    </svg>
  );
}
