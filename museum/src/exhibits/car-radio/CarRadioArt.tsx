import type {CSSProperties, ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {KNOB, PRESET, presetX} from './layout';
import {stations, type StationId} from './stations';
import './car-radio.css';

interface CarRadioArtProps {
  /** The preset that's pushed in. */
  station?: StationId | null;
  /** The preset being held down, which goes in further than the one that stays. */
  pressedStation?: StationId | null;
  hoveredStation?: StationId | null;
  hoveredKnob?: 'power' | 'volume' | null;
  isOn?: boolean;
  /** From 0 to 1. */
  volume?: number;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

const DIAL = {left: 72, right: 208} as const;
const dialX = (position: number) => DIAL.left + 10 + position * (DIAL.right - DIAL.left - 20);

/** In tens of kilohertz, the way they were printed. */
const FREQUENCIES = ['55', '60', '70', '80', '100', '120', '140', '160'];

/**
 * A 1950s car radio, still in its piece of the dashboard. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function CarRadioArt({
  station = null,
  pressedStation = null,
  hoveredStation = null,
  hoveredKnob = null,
  isOn = false,
  volume = 0.6,
  children
}: CarRadioArtProps) {
  let {id, url} = useSvgIds();
  let needle = stations.find(({id: stationId}) => stationId === station) ?? stations[0];

  return (
    <div className="artifact car-radio-artifact">
      <svg viewBox={VIEW_BOX} data-on={isOn} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}paint`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b5e0d6" />
            <stop offset="14%" stopColor="#84c4b8" />
            <stop offset="70%" stopColor="#5fa79c" />
            <stop offset="100%" stopColor="#43827a" />
          </linearGradient>
          <linearGradient id={`${id}deck`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5a9f94" />
            <stop offset="55%" stopColor="#8fcdc1" />
            <stop offset="100%" stopColor="#b9e3d9" />
          </linearGradient>
          <linearGradient id={`${id}recess`} x2="0%" y2="100%">
            <stop stopColor="#000" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}barrel`}>
            <stop stopColor="#55534f" />
            <stop offset="28%" stopColor="#f2f0eb" />
            <stop offset="60%" stopColor="#8b8984" />
            <stop offset="100%" stopColor="#3f3d3a" />
          </linearGradient>
          <linearGradient id={`${id}lip`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c6e9e0" />
            <stop offset="45%" stopColor="#7dbfb3" />
            <stop offset="100%" stopColor="#4a8b82" />
          </linearGradient>
          <linearGradient id={`${id}chrome`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#d9d7d1" />
            <stop offset="52%" stopColor="#83817c" />
            <stop offset="60%" stopColor="#c9c6c0" />
            <stop offset="86%" stopColor="#f7f6f2" />
            <stop offset="100%" stopColor="#8f8d88" />
          </linearGradient>
          <linearGradient id={`${id}face`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3a3835" />
            <stop offset="100%" stopColor="#1d1c1a" />
          </linearGradient>
          <linearGradient id={`${id}ivory`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbf4e2" />
            <stop offset="100%" stopColor="#e2d4b4" />
          </linearGradient>
          <linearGradient id={`${id}socket`} x2="0%" y2="100%">
            <stop stopColor="#361e08" stopOpacity="0.92" />
            <stop offset="18%" stopColor="#361e08" stopOpacity="0.56" />
            <stop offset="50%" stopColor="#361e08" stopOpacity="0.16" />
            <stop offset="90%" stopColor="#361e08" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#361e08" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id={`${id}lamp`}>
            <stop stopColor="#f09125" />
            <stop offset="6%" stopColor="#ffe092" />
            <stop offset="50%" stopColor="#e8b969" />
            <stop offset="94%" stopColor="#ffe092" />
            <stop offset="100%" stopColor="#f09125" />
          </linearGradient>
          <radialGradient id={`${id}light`}>
            <stop stopColor="#fffee2" stopOpacity="0.96" />
            <stop offset="38%" stopColor="#ffbb46" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#ff8c0c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}jewel`} cx="44%" cy="36%" r="62%">
            <stop stopColor="#fff3ae" />
            <stop offset="50%" stopColor="#ff941a" />
            <stop offset="100%" stopColor="#d3310d" />
          </radialGradient>
          <radialGradient id={`${id}knob`} cx="38%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#cfccc6" />
            <stop offset="100%" stopColor="#6d6b66" />
          </radialGradient>
          <ShadowFilters id={id} />
          <clipPath id={`${id}sockets`}>
            {stations.map((preset, index) => (
              <rect key={preset.id} x={presetX(index)} y={PRESET.top} width={PRESET.width} height={PRESET.height} rx="2" />
            ))}
          </clipPath>
        </defs>

        <ellipse cx="140" cy="206" rx="106" ry="7" fill="#141413" opacity="0.2" filter={url('contact')} />
        <ellipse cx="140" cy="205.5" rx="97" ry="3.5" fill="#141413" opacity="0.32" filter={url('contact-close')} />

        {/* The top of the dashboard runs back to the windshield, with a vent to clear the glass. */}
        <path d="M33 72 L50 49.5 Q52 47 56 47 H224 Q228 47 230 49.5 L247 72 Z" fill={url('deck')} stroke="#3c756d" strokeLinejoin="round" />
        <path d="M54 50 H226" stroke="#d9f3ec" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
        <path d="M84 53.5 H196 L200 59 H80 Z" fill="#234f49" stroke="#3c756d" strokeWidth="0.6" strokeLinejoin="round" />
        <path d={Array.from({length: 17}, (_, index) => `M${88 + index * 6.5} 53.8 L${84.4 + index * 6.95} 58.7`).join('')} stroke="#8fcdc1" strokeWidth="1.5" />
        <path d="M80.5 59.6 H199.5" stroke="#d9f3ec" strokeWidth="0.7" opacity="0.7" />

        {/* The dashboard, and the rolled edge along the top of it */}
        <path d="M36 80 H244 L240 200 C239.8 203.5 238 205 235 205 H45 C42 205 40.2 203.5 40 200 Z" fill={url('paint')} stroke="#3c756d" />
        <path d="M37 81 H243 L242.7 92 H37.3 Z" fill={url('recess')} opacity="0.55" />
        <rect x="30" y="64" width="220" height="18" rx="9" fill={url('lip')} stroke="#3c756d" />
        <path d="M39 68.5 H241" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        <path d="M38 79.5 H242" stroke="#d9f3ec" strokeWidth="0.8" strokeLinecap="round" opacity="0.35" />

        {/* Speaker grille */}
        <rect x="60" y="88" width="160" height="19" rx="9.5" fill={url('chrome')} stroke="#6f6d68" strokeWidth="0.8" />
        <rect x="63" y="91" width="154" height="13" rx="6.5" fill="#22211f" />
        {Array.from({length: 25}, (_, index) => (
          <rect key={index} x={68 + index * 5.89} y="91.4" width="2.6" height="12.2" rx="1.2" fill={url('chrome')} />
        ))}

        <rect x="63" y="91" width="154" height="7" rx="3.5" fill={url('recess')} />

        {/* Faceplate, standing proud of the dashboard */}
        <rect x="42" y="114" width="196" height="82" rx="9" fill="#173c37" opacity="0.45" />
        <rect x="42" y="111" width="196" height="82" rx="9" fill={url('chrome')} stroke="#6f6d68" strokeWidth="0.8" />
        <rect x="45.5" y="114.5" width="189" height="75" rx="6.5" fill={url('face')} />
        <rect x="45.5" y="114.5" width="189" height="9" rx="6.5" fill={url('recess')} />

        {/* The dial, lit from behind */}
        <rect x={DIAL.left - 2} y="117.5" width={DIAL.right - DIAL.left + 4} height="31" rx="4" fill={url('chrome')} />
        <rect x={DIAL.left} y="119.5" width={DIAL.right - DIAL.left} height="27" rx="2.6" fill="#38322a" />
        <g className="car-radio-lamp">
          <rect x={DIAL.left} y="119.5" width={DIAL.right - DIAL.left} height="27" rx="2.6" fill={url('lamp')} />
          {[DIAL.left + 2, DIAL.right - 2].map(x => (
            <ellipse key={x} cx={x} cy="133" rx="11" ry="21" fill={url('light')} />
          ))}
        </g>
        <g className="car-radio-scale">
          {FREQUENCIES.map((label, index) => {
            let x = dialX(index / (FREQUENCIES.length - 1));
            return (
              <g key={label}>
                <text x={x} y="130" textAnchor="middle">
                  {label}
                </text>
                <rect x={x - 0.4} y="133" width="0.8" height="5" />
                {index < FREQUENCIES.length - 1 &&
                  [0.25, 0.5, 0.75].map(part => (
                    <rect key={part} x={dialX((index + part) / (FREQUENCIES.length - 1)) - 0.25} y="134.5" width="0.5" height="3.5" />
                  ))}
              </g>
            );
          })}
          <rect x={dialX(0)} y="138" width={dialX(1) - dialX(0)} height="0.6" />
          {/* American radios of the time marked the two civil defense frequencies, 640 and 1240. */}
          {[1.4 / 7, 5.2 / 7].map(position => (
            <path key={position} d={`M${dialX(position)} 140.5 l2 3.4 h-4 Z`} />
          ))}
        </g>
        <g className="car-radio-needle" style={{'--needle': dialX(needle.dial)} as CSSProperties}>
          <rect x="-0.8" y="119.5" width="1.6" height="27" fill="#d5281e" />
        </g>
        <path d={`M${DIAL.left + 4} 121.5 H${DIAL.right - 4}`} stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.28" />

        <path d="M86 146L105 120H129L110 146Z M116 146L135 120H140L121 146Z" fill="#fff" opacity="0.09" />

        {/* Presets. One going in lets the last one out. */}
        {stations.map((preset, index) => (
          <rect key={preset.id} x={presetX(index) - 1} y={PRESET.top - 1} width={PRESET.width + 2} height={PRESET.height + 2} rx="3" fill="#0d0c0b" stroke="#5a5854" strokeWidth="0.7" />
        ))}
        <g clipPath={url('sockets')}>
          {stations.map((preset, index) => {
            let position = pressedStation === preset.id ? 'pressed' : station === preset.id ? 'in' : 'out';
            return (
              <g key={preset.id} className="car-radio-preset" data-position={position} data-hovered={hoveredStation === preset.id}>
                <rect x={presetX(index) + 0.5} y={PRESET.top + 0.5} width={PRESET.width - 1} height={PRESET.height - 1} rx="2" fill={url('ivory')} />
                <path className="car-radio-preset-lip" d={`M${presetX(index) + 0.5} ${PRESET.top + 6}v-6h23v6q-11.5 -2 -23 0`} fill="#fffdf6" />
                <rect className="car-radio-preset-shade" x={presetX(index) + 0.5} y={PRESET.top + 0.5} width={PRESET.width - 1} height={PRESET.height - 1} rx="2" fill={url('socket')} />
                <text x={presetX(index) + PRESET.width / 2} y={PRESET.top + 19} textAnchor="middle">
                  {preset.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* Power on the left, with its light */}
        <g transform={`translate(${KNOB.power} ${KNOB.y - 20})`}>
          <circle r="4.2" fill={url('chrome')} />
          <circle r="3.4" fill="#531f0e" stroke="#24130e" strokeWidth="0.6" />
          <g className="car-radio-lamp">
            <circle r="10" fill={url('light')} opacity="0.62" />
            <circle r="3.1" fill={url('jewel')} />
          </g>
          <circle cx="-1" cy="-1.3" r="0.75" fill="#fff" opacity="0.75" />
        </g>
        <Knob
          x={KNOB.power}
          fill={url('knob')}
          barrel={url('barrel')}
          angle={isOn ? 40 : -50}
          isHovered={hoveredKnob === 'power'}
          ticks={[-50, 40]}
        />
        {/* Volume on the right, under a wedge that gets louder */}
        <path d={`M${KNOB.volume - 6} ${KNOB.y - 17.5}h12v-5Z`} fill="#b9ab91" />
        <Knob
          x={KNOB.volume}
          fill={url('knob')}
          barrel={url('barrel')}
          angle={volume * 260 - 130}
          isHovered={hoveredKnob === 'volume'}
          ticks={[-130, -65, 0, 65, 130]}
        />

        <rect x="39" y="199" width="202" height="6" rx="2" fill={url('chrome')} />
      </svg>
      {children}
    </div>
  );
}

function Knob({
  x,
  fill,
  barrel,
  angle,
  isHovered,
  ticks
}: {
  x: number;
  fill: string;
  barrel: string;
  angle: number;
  isHovered: boolean;
  ticks: number[];
}) {
  return (
    <g transform={`translate(${x} ${KNOB.y})`}>
      {ticks.map(tick => {
        let radians = (tick * Math.PI) / 180;
        let radius = KNOB.radius + 2.6;
        return <circle key={tick} cx={radius * Math.sin(radians)} cy={-radius * Math.cos(radians)} r="0.7" fill="#b9ab91" opacity="0.72" />;
      })}
      <g className="car-radio-knob-shell" data-hovered={isHovered}>
        <ellipse cy="4.5" rx={KNOB.radius + 1.5} ry={KNOB.radius + 0.5} fill="#000" opacity="0.45" />
        {/* The side of it, seen from a little above */}
        <path d={`M${-KNOB.radius} 0 V2.6 A${KNOB.radius} ${KNOB.radius} 0 0 0 ${KNOB.radius} 2.6 V0 Z`} fill={barrel} stroke="#33312e" strokeWidth="0.6" />
        <circle r={KNOB.radius} fill={fill} stroke="#4d4b47" strokeWidth="0.7" />
        <circle r="6" fill="#2a2826" />
        <g className="car-radio-knob" style={{rotate: `${angle}deg`}}>
          <rect x="-0.9" y="-5.4" width="1.8" height="5" rx="0.9" fill="#fbf4e2" />
        </g>
      </g>
    </g>
  );
}

/** The radio in the gallery, switched off. The dial warms up when you come near. */
export function CarRadioPreview({isActive}: {isActive: boolean}) {
  return <CarRadioArt isOn={isActive} />;
}
