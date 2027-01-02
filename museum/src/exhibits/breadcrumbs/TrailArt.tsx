import type {CSSProperties, ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {INITIAL_WALK, LEG, LEG_TIME, places, placeX, type Walk} from './places';
import './trail.css';

interface TrailArtProps {
  walk?: Walk;
  hoveredPlace?: number | null;
  /** The bird has noticed you. */
  isAlert?: boolean;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

/** The window into the box. */
const VIEW = {left: 38, top: 50, width: 204, height: 128};
const CRUMBS_PER_LEG = 5;
/** How far behind the children the bird stays, in distance and in time. */
const BIRD_GAP = 14;
const BIRD_DELAY = 160;

const childrenX = (index: number) => placeX(index) - 8;
const trailY = (x: number) => 166.5 + Math.sin(((x - childrenX(0)) / LEG) * Math.PI) * 1.8;

/**
 * Hansel and Gretel in the woods, as a paper diorama. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function TrailArt({walk = INITIAL_WALK, hoveredPlace = null, isAlert = false, children}: TrailArtProps) {
  let {id, url} = useSvgIds();
  let {position, from, count} = walk;
  let isGoingBack = position < from;
  let style = {
    '--walk': `${Math.abs(position - from) * LEG_TIME}ms`,
    '--steps': Math.abs(position - from) * 3,
    '--pecks': Math.abs(position - from) * CRUMBS_PER_LEG,
    '--peck': `${LEG_TIME / CRUMBS_PER_LEG}ms`,
    '--bird-delay': `${isGoingBack ? BIRD_DELAY : 0}ms`,
    '--children-x': childrenX(position),
    '--bird-x': childrenX(position) + BIRD_GAP
  } as CSSProperties;

  /** Crumbs drop as the children pass, and go as the bird does. */
  let getDelay = (x: number) => {
    let distance = isGoingBack ? childrenX(from) + BIRD_GAP - x : x - childrenX(from);
    return Math.max(0, (distance / LEG) * LEG_TIME) + (isGoingBack ? BIRD_DELAY : 0);
  };

  return (
    <div className="artifact trail-artifact" style={style}>
      <svg viewBox={VIEW_BOX} data-walk={count === 0 ? undefined : isGoingBack ? 'back' : 'on'} data-alert={isAlert} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}walnut`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7d5337" />
            <stop offset="12%" stopColor="#5f3c26" />
            <stop offset="80%" stopColor="#4d2f1d" />
            <stop offset="100%" stopColor="#382113" />
          </linearGradient>
          <linearGradient id={`${id}lid`} x2="0%" y2="100%">
            <stop stopColor="#9f7050" />
            <stop offset="70%" stopColor="#b78054" />
            <stop offset="100%" stopColor="#7d4e31" />
          </linearGradient>
          <linearGradient id={`${id}brass`}>
            <stop stopColor="#634017" />
            <stop offset="28%" stopColor="#fad98a" />
            <stop offset="50%" stopColor="#c5974b" />
            <stop offset="82%" stopColor="#754719" />
            <stop offset="100%" stopColor="#b28642" />
          </linearGradient>
          <linearGradient id={`${id}rebate`} x2="0%" y2="100%">
            <stop stopColor="#170d08" />
            <stop offset="80%" stopColor="#472613" />
            <stop offset="100%" stopColor="#b17a48" />
          </linearGradient>
          <linearGradient id={`${id}sky`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#16274a" />
            <stop offset="60%" stopColor="#2f5a78" />
            <stop offset="100%" stopColor="#6fa0a0" />
          </linearGradient>
          <linearGradient id={`${id}shade`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <ShadowFilters id={id} />
          {/* Cut paper: light catches the edge facing the lamp, and each sheet stands off the one behind. */}
          <filter id={`${id}paper`} x="-20%" y="-20%" width="140%" height="150%">
            <feOffset in="SourceAlpha" dx="0.45" dy="0.6" result="inner" />
            <feComposite in="SourceAlpha" in2="inner" operator="out" result="edge" />
            <feFlood floodColor="#fffbe9" floodOpacity="0.3" />
            <feComposite in2="edge" operator="in" result="lit" />
            <feDropShadow in="SourceGraphic" dx="1.1" dy="2" stdDeviation="1.6" floodColor="#04121a" floodOpacity="0.6" result="sheet" />
            <feMerge>
              <feMergeNode in="sheet" />
              <feMergeNode in="lit" />
            </feMerge>
          </filter>
          <pattern id={`${id}fibers`} patternUnits="userSpaceOnUse" width="37" height="29" patternTransform="rotate(12)">
            <path d="M3 5l2 0.6M14 2l0.6 1.6M25 7l1.8 -0.7M33 15l0.4 1.5M8 14l1.7 0.2M19 18l1.2 1M29 24l1.8 0.3M4 25l0.8 -1.5M15 26l1.6 -0.3" stroke="#fff" strokeWidth="0.3" />
            <path d="M9 8l1.4 0.8M21 11l0.3 1.6M31 4l1.4 0.4M2 18l1.5 -0.6M13 21l1 1M25 16l1.5 0.4" stroke="#000" strokeWidth="0.3" />
          </pattern>
          <clipPath id={`${id}view`}>
            <rect x={VIEW.left} y={VIEW.top} width={VIEW.width} height={VIEW.height} rx="2" />
          </clipPath>
        </defs>

        <ellipse cx="140" cy="205" rx="98" ry="6" fill="#141413" opacity="0.18" filter={url('contact')} />
        {[50, 230].map(x => (
          <g key={x} transform={`translate(${x} 206)`}>
            <ellipse rx="11" ry="2.5" opacity="0.4" filter={url('contact-close')} />
            <path d="M-7 -7H7V-5Q7 -3 4 0H-4Q-7 -3 -7 -5Z" fill={url('brass')} stroke="#482508" strokeWidth="0.6" />
            <path d="M-7 -4H7 M-4 -1H4" stroke="#4e2b11" strokeWidth="0.65" />
          </g>
        ))}

        {/* A mitered walnut case with a shallow top and a rebated opening. */}
        <path d="M30 43L38 34H242L250 43Z" fill={url('lid')} stroke="#5d351e" strokeLinejoin="round" />
        <path d="M38 36Q76 39 119 36T189 37L240 36 M35 40Q80 38 134 40T246 39" fill="none" stroke="#60361a" strokeWidth="0.55" opacity="0.48" />
        <rect x="30" y="42" width="220" height="159" rx="1.5" fill={url('walnut')} stroke="#2c190d" strokeWidth="0.8" />
        <path d="M31 43H249 M32 44V199 M248 44V199" fill="none" stroke="#dfaa75" strokeWidth="0.8" opacity="0.68" />
        <path d="M31 43L39 51 M249 43L241 51 M31 200L39 192 M249 200L241 192" stroke="#261208" strokeWidth="0.8" />
        <path d="M34 48Q37 81 34 113T35 189 M246 47Q244 103 246 134L245 193 M36 46Q84 44 140 46T244 45" stroke="#341906" strokeWidth="0.7" opacity="0.5" fill="none" />
        <rect x="35.5" y="47" width="209" height="133" rx="2.5" fill={url('rebate')} stroke="#2e190f" strokeWidth="0.6" />

        <g clipPath={url('view')}>
          <rect x={VIEW.left} y={VIEW.top} width={VIEW.width} height={VIEW.height} fill={url('sky')} />
          {STARS.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="0.7" fill="#fff3cf" opacity="0.8" />
          ))}
          {/* The moon and its glow are rounds of paper, one on top of another. */}
          {([[29, '#27466b'], [18.5, '#3f6a88'], [8.5, '#fff3cf']] as const).map(([radius, color]) => (
            <circle key={radius} cx="166" cy="76" r={radius} fill={color} filter={url('paper')} />
          ))}

          {/* Sheets of paper trees, nearer and darker each time */}
          <g fill="#58909a" filter={url('paper')}>
            <path d="M38 128 Q58 108 82 120 T128 116 T176 122 T214 112 T242 120 V180 H38 Z" />
          </g>
          <Pines trees={FAR_PINES} fill="#356f79" filter={url('paper')} ground="M38 143H242V180H38Z" />
          <Pines trees={NEAR_PINES} fill="#1f4f50" filter={url('paper')} ground="M38 150 Q88 144 140 150 T242 148 V180 H38 Z" />

          <g filter={url('paper')}>
            <path d="M38 157 Q88 151 140 156 T242 154 V180 H38 Z" fill="#417a58" />
          </g>
          <Pines trees={[[placeX(1) - 9, 159, 23, 62]]} fill="#4f8a5d" filter={url('paper')} />
          <Pines trees={[[placeX(1) + 9, 160, 20, 46]]} fill="#6aa872" filter={url('paper')} />
          <g filter={url('paper')}>
            <Cottage x={placeX(0)} />
          </g>
          <g filter={url('paper')}>
            <Stump x={placeX(2)} />
          </g>
          <g filter={url('paper')}>
            <CandyHouse x={placeX(3)} />
          </g>

          {/* The path, and what's left of the crumbs */}
          <path d={`M38 ${trailY(38) + 3} ${Array.from({length: 35}, (_, index) => `L${38 + index * 6} ${trailY(38 + index * 6) + 2.4}`).join(' ')}`} fill="none" stroke="#8a6d49" strokeWidth="9.5" filter={url('paper')} />
          {places.slice(1).map((place, leg) =>
            Array.from({length: CRUMBS_PER_LEG}, (_, index) => {
              let x = childrenX(leg) + ((index + 1) / (CRUMBS_PER_LEG + 1)) * LEG;
              return (
                <ellipse
                  key={`${place.id}-${index}`}
                  className="trail-crumb"
                  data-eaten={leg >= position}
                  style={{transitionDelay: `${getDelay(x)}ms`}}
                  cx={x}
                  cy={trailY(x) + 2 + (index % 2) * 1.6}
                  rx={1.9 - (index % 3) * 0.25}
                  ry={1.5 - (index % 2) * 0.2}
                  fill="#ffdf9f"
                  stroke="#b57f36"
                  strokeWidth="0.4"
                />
              );
            })
          )}

          <g className="trail-children">
            <g transform="translate(0 169.5)">
              <g key={count} className="trail-walkers">
                <g filter={url('paper')}>
                  <Children />
                </g>
              </g>
            </g>
          </g>
          <g className="trail-bird">
            <g transform="translate(0 170)">
              <g key={count} className="trail-bird-body">
                <g filter={url('paper')}>
                  <Bird />
                </g>
              </g>
            </g>
          </g>

          {/* The nearest sheet frames the rest. Then it's the shade of the box, and a little glare off the glass. */}
          <path d={FRAME} fill="#143835" filter={url('paper')} />
          <rect x={VIEW.left} y={VIEW.top} width={VIEW.width} height={VIEW.height} fill={url('fibers')} opacity="0.16" />
          <rect x={VIEW.left} y={VIEW.top} width={VIEW.width} height="9" fill={url('shade')} />
          <path d="M38 118 L104 50 H132 L38 147 Z" fill="#fff" opacity="0.05" />
        </g>

        {/* Labels, on the front of the box */}
        {places.map((place, index) => {
          let x = placeX(index);
          let status = index === position ? 'here' : index < position ? 'behind' : index === position + 1 ? 'next' : 'unknown';
          let separator = index <= position ? 'active' : index === position + 1 ? 'next' : 'unknown';
          return (
            <g key={place.id} className="trail-label" data-status={status} data-hovered={hoveredPlace === index}>
              {index > 0 && (
                <path
                  className="trail-separator"
                  data-state={separator}
                  d={`M${x - LEG / 2 - 1.2} 187.5l2.5 2.7-2.5 2.7`}
                  fill="none"
                  stroke="#e4bb75"
                  strokeWidth="1.15"
                  strokeLinejoin="round"
                />
              )}
              <rect x={x - 22.5} y="181.8" width="45" height="16.6" rx="1.6" fill="#1e1008" />
              <rect className="trail-label-card" x={x - 22} y="182.3" width="44" height="15" rx="1.2" stroke="#c59853" strokeWidth="0.55" />
              {[-20.2, 20.2].map(dx => (
                <circle key={dx} cx={x + dx} cy="190" r="0.85" fill={url('brass')} stroke="#64421f" strokeWidth="0.3" />
              ))}
              <text x={x} y="192.2" textAnchor="middle">
                {place.label}
              </text>
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}

const STARS = [[48, 64], [63, 58], [84, 70], [101, 59], [122, 66], [139, 57], [192, 60], [207, 72], [226, 61]] as const;
const GRASS = `M38 180 ${Array.from({length: 52}, (_, index) => `L${38 + index * 4} ${index % 2 ? 179 : 175.5 - ((index * 13) % 7) * 0.5}`).join(' ')} L242 180 Z`;

/** Branches hanging down from the top, trees at either side, and grass along the bottom. */
const FRAME = [
  `M36 46 H244 V56 ${Array.from({length: 26}, (_, index) => {
    let x = 240 - index * 8;
    // Lower toward the corners, clear of the moon and the stars in the middle.
    let drop = 2 + (x - 140) ** 2 / 1100;
    return `L${x + 3} ${50 + drop + ((index * 5) % 3)} L${x} ${50.5 + drop * 0.45}`;
  }).join(' ')} L36 56 Z`,
  'M36 50 L41 72 H39.5 L44.5 94 H42 L47 118 H43 L48.5 146 H43.5 L46 182 H36 Z',
  'M244 50 L240 72 H241 L238.5 94 H240 L237.5 118 H240.2 L238 146 H240.5 L239 182 H244 Z',
  GRASS
].join(' ');

type Pine = readonly [x: number, base: number, width: number, height: number];
const FAR_PINES = [40, 53, 68, 80, 95, 107, 121, 133, 147, 184, 198, 211, 225, 239].map((x, index): Pine => [x, 146, 17, 46 + ((index * 7) % 5) * 6]);
const NEAR_PINES = [36, 87, 99, 131, 143, 189, 242].map((x, index): Pine => [x, 153, 21, 58 + ((index * 5) % 4) * 8]);

/** Trees cut from one sheet, each with a fold down the middle. */
function Pines({trees, fill, filter, ground}: {trees: readonly Pine[]; fill: string; filter: string; ground?: string}) {
  return (
    <g fill={fill} filter={filter}>
      {trees.map(tree => (
        <g key={tree[0]}>
          <path d={pine(...tree)} />
          <path d={pine(...tree, true)} fill="#000" opacity="0.13" />
        </g>
      ))}
      {ground && <path d={ground} />}
    </g>
  );
}

/** Three layers of branches, or only the half that's turned away from the light. */
function pine(x: number, base: number, width: number, height: number, isShade = false) {
  let half = width / 2;
  let top = base - height;
  let at = (part: number) => top + height * part;
  let right = `M${x} ${top} L${x + half * 0.55} ${at(0.36)} H${x + half * 0.3} L${x + half * 0.8} ${at(0.64)} H${x + half * 0.45} L${x + half} ${at(0.92)} H${x + 1.6} V${base + 3}`;
  if (isShade) return `${right} H${x} Z`;
  return `${right} H${x - 1.6} V${at(0.92)} H${x - half} L${x - half * 0.45} ${at(0.64)} H${x - half * 0.8} L${x - half * 0.3} ${at(0.36)} H${x - half * 0.55} Z`;
}

function Cottage({x}: {x: number}) {
  return (
    <g transform={`translate(${x + 3} 154)`}>
      <rect x="6" y="-42" width="5" height="14" fill="#8b7a6b" />
      <rect x="-14" y="-23" width="28" height="23" fill="#ecdcba" />
      <path d="M-14 -21 H14 V-17.4 L-14 -18.2 Z" fill="#3a2412" opacity="0.32" />
      <path d="M-18 -21 L0 -39 L18 -21 Z" fill="#a0573a" />
      <path d="M0 -39 L18 -21 H0 Z" fill="#000" opacity="0.12" />
      <rect x="2" y="-14" width="8" height="14" rx="0.8" fill="#6b4128" />
      <rect x="-10" y="-16" width="8" height="8" fill="#ffc95c" stroke="#6b4128" strokeWidth="1" />
      <path d="M-6 -16 V-8 M-10 -12 H-2" stroke="#6b4128" strokeWidth="0.8" />
    </g>
  );
}

function Stump({x}: {x: number}) {
  return (
    <g transform={`translate(${x + 7} 161)`}>
      <path d="M-9 -12 H9 L11 0 H-11 Z" fill="#7a5638" />
      <ellipse cy="-12" rx="9" ry="3" fill="#d8b384" />
      <ellipse cy="-12" rx="5" ry="1.6" fill="none" stroke="#a37b4e" strokeWidth="0.8" />
      {[[14, 1, 1], [-15, 0.5, 0.75]].map(([left, bottom, size]) => (
        <g key={left} transform={`translate(${left} ${bottom}) scale(${size})`}>
          <rect x="-1.4" y="-6" width="2.8" height="6" rx="1" fill="#f4ead4" />
          <path d="M-5 -5.5 C-5 -11 5 -11 5 -5.5 Z" fill="#cf3b30" />
          <circle cx="-1.8" cy="-7.6" r="0.8" fill="#fff" />
          <circle cx="1.8" cy="-7" r="0.7" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

const CANDY = ['#e8534a', '#f6c445', '#58b28c', '#e88bb0', '#6fa8dc'];

function CandyHouse({x}: {x: number}) {
  return (
    <g transform={`translate(${x} 154)`}>
      <rect x="-16" y="-25" width="32" height="25" fill="#b56d35" />
      <path d="M-20 -22 L0 -45 L20 -22 Z" fill="#8d4c22" />
      <path d="M-16 -20 H16 V-14.5 Q8 -12.5 0 -14.5 T-16 -14 Z" fill="#3a1c08" opacity="0.36" />
      {/* Icing, dripping off the roof */}
      <path d="M-21 -21.5 L0 -46 L21 -21.5 C21 -18 17 -18 17 -21 C16 -17 12 -17 12 -21 C11 -18 7 -18 7 -21 C6 -16.5 1 -16.5 1 -21 C0 -18 -4 -18 -4 -21 C-5 -17 -9 -17 -9 -21 C-10 -18 -14 -18 -14 -21 C-15 -17 -21 -17 -21 -21.5 Z" fill="#fff8ee" />
      {CANDY.map((color, index) => (
        <circle key={color} cx={[-11, -5.5, 0, 5.5, 11][index]} cy={[-26, -32.5, -39, -32.5, -26][index]} r="1.9" fill={color} />
      ))}
      <path d="M-4 0 V-9 A4 4 0 0 1 4 -9 V0 Z" fill="#5c2f14" stroke="#fff8ee" strokeWidth="1" />
      {[-10.5, 10.5].map(left => (
        <rect key={left} x={left - 2.8} y="-13" width="5.6" height="5.6" rx="1" fill="#ffc95c" stroke="#fff8ee" strokeWidth="1" />
      ))}
      {[-18.5, 18.5].map(left => (
        <path key={left} d={`M${left} 0 V-15`} stroke="#fff8ee" strokeWidth="2.6" strokeLinecap="round" />
      ))}
      {[-18.5, 18.5].map(left => (
        <path key={left} d={`M${left} -0.5 V-15`} stroke="#e8534a" strokeWidth="2.6" strokeDasharray="2 2.4" />
      ))}
    </g>
  );
}

/** Hansel and Gretel, facing deeper into the woods. */
function Children() {
  return (
    <>
      <g transform="translate(-4.6 0)">
        <path d="M-1.8 -5 V0 M1.8 -5 V0" stroke="#e9c4a0" strokeWidth="1.6" />
        <path d="M-2.2 -13 H2.2 L4.4 -4 H-4.4 Z" fill="#d6423a" />
        <path d="M-1.6 -9.4 H1.6 L2.6 -4 H-2.6 Z" fill="#fff3e2" />
        <circle cy="-15.6" r="3" fill="#f3d0ad" />
        <path d="M-3.2 -15 C-3.6 -20.4 3.4 -20.4 3.1 -16.4 C1 -17.6 -1 -17.4 -1.4 -15.6 C-1.6 -14 -2.6 -12 -3.6 -11.4 Z" fill="#e0aa45" />
      </g>
      <g transform="translate(4.4 0)">
        <path d="M-1.6 -5 V0 M1.6 -5 V0" stroke="#e9c4a0" strokeWidth="1.6" />
        <rect x="-3" y="-8" width="6" height="4.4" rx="0.8" fill="#7a5638" />
        <rect x="-3" y="-14.4" width="6" height="7.4" rx="1.4" fill="#e9e2cd" />
        <path d="M-1.6 -14.4 V-7 M1.6 -14.4 V-7" stroke="#4d7f52" strokeWidth="1.1" />
        <circle cy="-17" r="3" fill="#f3d0ad" />
        <path d="M-3.8 -17.8 C-3.4 -22.4 3 -22.2 3.4 -18.4 L5.2 -17.8 Z" fill="#4d7f52" />
      </g>
    </>
  );
}

function Bird() {
  return (
    <>
      <path d="M-1 -2 V0.6 M1 -2 V0.6" stroke="#e39a35" strokeWidth="0.7" />
      <path d="M-3.6 -5.4 C-2 -9 3 -7.6 4.4 -4.8 L8.4 -5.6 L5 -2.8 C2 -0.6 -3.4 -0.8 -3.8 -4 Z" fill="#f4f7f8" stroke="#8ba0aa" strokeWidth="0.4" />
      <circle cx="-3.2" cy="-6.6" r="2.4" fill="#f4f7f8" stroke="#8ba0aa" strokeWidth="0.4" />
      <path d="M-5.3 -7 L-8 -5.9 L-5.2 -5.5 Z" fill="#e39a35" />
      <circle cx="-3.9" cy="-7.1" r="0.55" fill="#1b2a30" />
      <path className="trail-wing" d="M-0.6 -5.6 C1.6 -6.8 4 -5.4 5.4 -3.4 C3 -2.8 0.6 -3 -0.6 -5.6 Z" fill="#b9cbd3" />
    </>
  );
}

/** The diorama in the gallery, with the trail still whole. The bird hops when you come near. */
export function TrailPreview({isActive}: {isActive: boolean}) {
  return <TrailArt isAlert={isActive} />;
}
