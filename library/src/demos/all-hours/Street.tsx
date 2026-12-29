import {createContext, use, type ReactNode} from 'react';
import {random} from '../../shared/random';
import {BAKERY, BAR, isIn, LAMPS, loavesAt, mix} from './dayCycle';
import {People} from './People';
import {WindowCat} from './WindowCat';

type Spans = (readonly [number, number])[];

/** Where the houses stand. */
const GROUND = 372;
const LIT = '#ffd25e';

/** The hour, and what a color looks like in its light. */
const Now = createContext({hour: 0, paint: (color: string) => color});

export function Street({hour, light}: {hour: number; light: number}) {
  let paint = (color: string) => mix(mix(color, '#24133f', 0.74), color, light);
  return (
    <svg className="street" aria-hidden="true" viewBox="0 0 1600 400">
      <Now value={{hour, paint}}>
        <House x={0} w={150} h={210} color="#e2725b" roof="gable">
          <Windows x={24} y={36} cols={2} rows={3} dx={62} seed={1} />
        </House>
        <House x={150} w={170} h={290} color="#f2c14e" roof="flat">
          <Windows x={24} y={20} cols={3} rows={4} seed={9} />
          <Door x={70} y={290} color="#7a3b2e" />
        </House>
        <House x={320} w={110} h={236} color="#4f9f95" roof="gable">
          <Windows x={22} y={20} cols={2} rows={3} dx={40} seed={23} />
          <Door x={42} y={236} color="#f6e4c2" />
        </House>
        <House x={430} w={140} h={250} color="#f29ab2" roof="flat">
          <Windows x={24} y={26} cols={2} rows={2} dx={64} seed={31} />
          <Bookshop />
        </House>
        <Home />
        <ClockTower />
        <Bakery />
        <Bar />
        <House x={1160} w={150} h={296} color="#8fa8cf" roof="flat">
          <Windows x={24} y={30} cols={2} rows={4} dx={70} seed={47} />
          <Door x={60} y={296} color="#33415f" />
        </House>
        <House x={1310} w={120} h={220} color="#f6e4c2" roof="gable">
          <Windows x={24} y={28} cols={2} rows={3} dx={44} seed={59} />
        </House>
        <House x={1430} w={170} h={270} color="#c4563f" roof="flat">
          <Windows x={24} y={28} cols={3} rows={3} seed={67} />
          <Door x={70} y={270} color="#f2c14e" />
        </House>
        <rect y={GROUND} width="1600" height="30" fill={paint('#d9c8ab')} />
        <rect y="396" width="1600" height="5" fill={paint('#a89a86')} />
        {[96, 446, 754, 1152, 1424].map(x => (
          <Lamp key={x} x={x} />
        ))}
        <People hour={hour} paint={paint} />
      </Now>
    </svg>
  );
}

interface HouseProps {
  x: number;
  w: number;
  h: number;
  color: string;
  roof?: 'gable' | 'flat';
  /** Drawn from the house's top left corner. */
  children: ReactNode;
}

function House({x, w, h, color, roof, children}: HouseProps) {
  let {paint} = use(Now);
  return (
    <g transform={`translate(${x} ${GROUND - h})`}>
      {roof === 'gable' && <path d={`M-6 4L${w / 2} -52L${w + 6} 4z`} fill={paint('#5d3b4a')} />}
      <rect width={w} height={h} fill={paint(color)} />
      {roof === 'flat' && <path d={`M-5-10h${w + 10}v12h-${w + 10}z`} fill={paint(mix(color, '#14110a', 0.28))} />}
      {children}
    </g>
  );
}

function Door({x, y, color}: {x: number; y: number; color: string}) {
  let {paint} = use(Now);
  return <path d={`M${x} ${y - 58}h30v58h-30z`} fill={paint(color)} />;
}

/** When someone ordinary has their light on: before work, and from getting home until bed. */
function usual(seed: number): Spans {
  if (random(seed) < 0.12) return [];
  let up = 6 + random(seed + 0.1) * 1.6;
  let home = 17.4 + random(seed + 0.2) * 2;
  let bed = 21.4 + random(seed + 0.3) * 2.8;
  return [[up, up + 0.8 + random(seed + 0.4) * 0.7], [home, bed]];
}

interface WindowProps {
  x: number;
  y: number;
  on: Spans;
  color?: string;
  children?: ReactNode;
}

/** One window. Whoever is behind it only shows when the light is on. */
function Window({x, y, on, color = LIT, children}: WindowProps) {
  let {hour, paint} = use(Now);
  let isLit = isIn(hour, on);
  return (
    <svg x={x} y={y} width="26" height="36">
      <rect width="26" height="36" fill={isLit ? color : paint('#a9d3e6')} />
      {isLit && children}
      <path d="M13 0V36M0 15H26" stroke={paint('#fff6e5')} strokeWidth="2" />
      <rect width="26" height="36" fill="none" stroke={paint('#fff6e5')} strokeWidth="5" />
    </svg>
  );
}

interface WindowsProps {
  x: number;
  y: number;
  cols: number;
  rows: number;
  dx?: number;
  seed: number;
}

function Windows({x, y, cols, rows, dx = 48, seed}: WindowsProps) {
  let {hour} = use(Now);
  return Array.from({length: cols * rows}, (_, i) => {
    let mine = seed + i;
    // Some of them wander about in there, and some watch television.
    let kind = random(mine + 0.6);
    let on = usual(mine);
    if (kind > 0.8 && on.length) on = [on[0], [on[1][0], 21]];
    return (
      <g key={i}>
        <Window x={x + (i % cols) * dx} y={y + Math.floor(i / cols) * 58} on={kind > 0.8 ? [...on, [21, 23.6]] : on} color={kind > 0.8 && hour > 21 ? '#86b8ff' : LIT}>
          {kind < 0.45 && <Someone x={13 + Math.sin(hour * 9 + mine) * 8} />}
        </Window>
      </g>
    );
  });
}

/** Whoever is behind a window, from the shoulders up. */
const Someone = ({x, y = 16}: {x: number; y?: number}) => <path transform={`translate(${x} ${y})`} d="M-6 0a6 6 0 1 1 12 0a6 6 0 0 1-3 5.2c5 1 8 5 8 10v9h-22v-9c0-5 3-9 8-10a6 6 0 0 1-3-5.2z" fill="#4a2a4f" />;

/** The middle of the street: the night owl, the baby, and where the cat lives. */
function Home() {
  let {hour, paint} = use(Now);
  return (
    <House x={570} w={120} h={296} color="#b9a2e8" roof="gable">
      <Window x={20} y={28} on={[[7.4, 8], [19, 28.3]]}>
        {/* At a desk, nodding a little. */}
        <Someone x={9} y={17 + Math.sin(hour * 20)} />
        <path d="M14 28l3-9h9v9z" fill="#4a2a4f" />
      </Window>
      <Window x={74} y={28} on={usual(3)} />
      <Window x={20} y={88} on={[[1.25, 1.9], [5.1, 5.4], [6.6, 7.8], [18, 20]]}>
        {/* Up and down with the baby. */}
        <Someone x={13 + Math.sin(hour * 60) * 5} />
        <circle cx={18 + Math.sin(hour * 60) * 5} cy="24" r="4" fill="#ffd25e" />
      </Window>
      <Window x={74} y={88} on={[[6.6, 7.6], [17.9, 22.2]]}>
        <Someone x={13} />
      </Window>
      <Window x={20} y={148} on={[[6.8, 8], [17.8, 22.6]]} />
      <Window x={74} y={148} on={usual(5)} />
      <Window x={20} y={222} on={[[6.4, 8.1], [17.75, 21.8]]} />
      {/* It's in all day. */}
      {hour >= 6.45 && hour < 21 && (
        <g transform="translate(22 233.7)">
          <WindowCat />
        </g>
      )}
      <path d="M72 226h32v70H72z" fill={paint('#e2725b')} />
      <circle cx="98" cy="264" r="2" fill={paint('#ffd25e')} />
    </House>
  );
}

/** It tells the right time. */
function ClockTower() {
  let {hour, paint} = use(Now);
  let hand = (turns: number, length: number, width: number) => <path d={`M0 5V-${length}`} transform={`rotate(${turns * 360})`} stroke="#241531" strokeWidth={width} strokeLinecap="round" />;
  return (
    <g transform={`translate(690 0)`}>
      <path d="M-4 24L42-52L88 24z" fill={paint('#3f7f86')} />
      <path d="M0 20h84v352H0z" fill={paint('#e9d3b0')} />
      <path d="M-5 106h94v10h-94z" fill={paint('#b89c78')} />
      <g transform="translate(42 63)">
        <circle r="33" fill={paint('#b89c78')} />
        <circle r="28" fill={mix('#ffe9a8', '#fffaf0', isIn(hour, LAMPS) ? 0 : 1)} />
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d="M0-25v4" transform={`rotate(${i * 30})`} stroke="#241531" strokeWidth={i % 3 ? 1.5 : 3} />
        ))}
        {hand(hour / 12, 13, 5)}
        {hand(hour, 20, 3)}
      </g>
      <path d="M32 150a10 10 0 0 1 20 0v34H32zM32 226a10 10 0 0 1 20 0v34H32z" fill={paint('#6b5470')} />
      <path d="M24 372v-46a18 18 0 0 1 36 0v46z" fill={paint('#6b5470')} />
    </g>
  );
}

function Bakery() {
  let {hour, paint} = use(Now);
  let [opens, closes] = BAKERY;
  let isWorking = hour >= 4 && hour < closes + 0.4;
  // The awning comes down as it opens.
  let awning = 34 * Math.max(0, Math.min(1, (hour - opens + 0.15) / 0.15, (closes + 0.15 - hour) / 0.15));
  let loaves = loavesAt(hour);
  return (
    <House x={774} w={226} h={230} color="#f7e6c6">
      {hour >= 4.3 && hour < 11 && [0, 1, 2].map(i => <circle key={i} className="puff" cx="186" cy="-62" r="11" fill={mix('#8d7fa8', '#ffffff', paint('#ffffff') === '#ffffff' ? 1 : 0.3)} style={{animationDelay: `${i * -1.7}s`}} />)}
      <path d="M172-46h28v44h-28z" fill={paint('#c4563f')} />
      <path d="M-6 2L16-34H210L232 2z" fill={paint('#a8483a')} />
      <Window x={30} y={24} on={[[3.5, 4], [19, 20.6]]}>
        <Someone x={13 + Math.sin(hour * 25) * 5} />
      </Window>
      <Window x={100} y={24} on={[[19, 20.4]]} />
      <Window x={170} y={24} on={[[18.6, 20.8]]} color="#86b8ff" />
      <path d="M0 76h226v34H0z" fill={paint('#c4563f')} />
      <text x="113" y="101" fontSize="24" fill={isWorking ? '#fff6e5' : paint('#fff6e5')}>
        BAKERY
      </text>
      <svg x="14" y="124" width="136" height="80">
        <path d="M0 0h136v80H0z" fill={isWorking ? LIT : paint('#8fa9b5')} />
        {isWorking && (
          <g transform={`translate(${68 + Math.sin(hour * 14) * 44} 40)`}>
            <Someone x={0} y={0} />
            <path d="M-11 20h22v40h-22z" fill="#4a2a4f" />
            <path d="M-8-5c-5-9 3-13 8-10 5-3 13 1 8 10z" fill="#fff6e5" />
          </g>
        )}
        <path d="M0 54h136v3H0zM0 77h136v3H0z" fill={isWorking ? '#8a5a34' : paint('#8a5a34')} />
        {Array.from({length: loaves}, (_, i) => (
          <path key={i} d="M1 0c-2-10 16-10 14 0z" transform={`translate(${6 + (i % 6) * 21} ${i < 6 ? 54 : 77}) scale(1.2)`} fill={isWorking ? '#b8692c' : paint('#b8692c')} />
        ))}
      </svg>
      <path d="M166 124h44v106h-44z" fill={paint('#4f9f95')} />
      <path d="M173 132h30v52h-30z" fill={isWorking ? LIT : paint('#8fa9b5')} />
      {awning > 0 &&
        Array.from({length: 11}, (_, i) => <path key={i} d={`M${i * 20.6} 110h20.6l${(i - 4) * 0.8} ${awning}a10.3 ${awning * 0.25} 0 0 1-20.6 0z`} fill={paint(i % 2 ? '#fff6e5' : '#e2725b')} />)}
    </House>
  );
}

function Bar() {
  let {hour, paint} = use(Now);
  let isOpen = isIn(hour, BAR);
  return (
    <House x={1000} w={160} h={204} color="#7b4a63" roof="flat">
      <Windows x={24} y={22} cols={3} rows={1} dx={43} seed={83} />
      <path d="M0 84h160v32H0z" fill={paint('#3a2440')} />
      <text x="80" y="109" fontSize="25" fill={isOpen ? '#ff7fa6' : paint('#a88a9d')}>
        BAR
      </text>
      <svg x="14" y="128" width="86" height="52">
        <path d="M0 0h86v52H0z" fill={isOpen ? '#ff9f5a' : paint('#6a5a78')} />
        {isOpen && [14, 34, 58, 74].map((x, i) => (isIn(hour, [[18, 25]]) || i < 2) && <Someone key={x} x={x + Math.sin(hour * 12 + i * 2) * 3} y={31 + Math.sin(hour * 30 + i) * 1.5} />)}
      </svg>
      <path d="M112 128h34v76h-34z" fill={isOpen ? '#ff9f5a' : paint('#3a2440')} />
    </House>
  );
}

/** One book in the window for each on the shelf. */
const SPINES = ['#b9a2ff', '#ffc800', '#6a3f94', '#ff4b1f', '#b2ef6c', '#ff9ccf', '#0f6b50', '#1f2657'];

function Bookshop() {
  let {hour, paint} = use(Now);
  let isOpen = isIn(hour, [[10, 18]]);
  return (
    <>
      <path d="M0 140h140v28H0z" fill={paint('#33415f')} />
      <text x="70" y="161" fontSize="20" fill={paint('#fff6e5')}>
        BOOKS
      </text>
      <path d="M12 178h76v50H12z" fill={isOpen ? '#fff0c4' : paint('#8fa9b5')} />
      {SPINES.map((color, i) => (
        <path key={color} d={`M${17 + i * 8.4} ${226 - 30 - (i % 3) * 5}h7V226h-7z`} fill={paint(color)} />
      ))}
      <path d="M100 178h28v72h-28z" fill={paint('#33415f')} />
      <path d="M105 184h18v34h-18z" fill={isOpen ? '#fff0c4' : paint('#8fa9b5')} />
    </>
  );
}

function Lamp({x}: {x: number}) {
  let {hour, paint} = use(Now);
  let isLit = isIn(hour, LAMPS);
  return (
    <g transform={`translate(${x} 0)`}>
      {isLit && <path d="M-8 262L-62 388H62L8 262z" fill={LIT} opacity="0.2" />}
      <path d="M-2 262h4v124h-4zM-7 382h14v5H-7z" fill={paint('#3a2f4a')} />
      <path d="M-9 262l-3-20h24l-3 20z" fill={isLit ? '#ffe9a8' : paint('#dfe8ea')} />
      <path d="M-14 243L0 232l14 11z" fill={paint('#3a2f4a')} />
    </g>
  );
}
