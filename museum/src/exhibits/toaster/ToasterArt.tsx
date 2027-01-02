import type {ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import type {SlotIndex} from './toasts';
import './toaster.css';

export interface SliceView {
  /** Down in the slot, popped up, or resting with its crust peeking out. */
  position: 'down' | 'peek' | 'popped';
  /** What it says once it's toast. */
  message?: string;
  isRaised?: boolean;
  isGlowing?: boolean;
  /** Counts the slices this slot has gone through. Each one after the first rises into place. */
  serving?: number;
}

/** A dismissed slice, jumping out of its slot. */
export interface LeavingSlice {
  key: string;
  slot: SlotIndex;
  message: string;
}

interface ToasterArtProps {
  /** In the front and back slots. */
  slices: [SliceView, SliceView];
  leaving?: LeavingSlice[];
  onLeft?: (key: string) => void;
  lever?: 'up' | 'nudged' | 'down';
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

/**
 * Where each slot opens, and how far down it the bottom of a popped slice sits. The back slice is a
 * little smaller, being further away, and pops higher, so it shows over the front one.
 */
const SLOTS = {
  0: {y: 92, halfWidth: 53, height: 7, popped: 120, scale: 1},
  1: {y: 83, halfWidth: 49, height: 5, popped: 90, scale: 0.93}
} as const;

const CENTER = 140;
const NO_LEAVING: LeavingSlice[] = [];

const BODY = 'M59 120 C59 103 71 95 91 95 H189 C209 95 221 103 221 120 L224 188 C224 193 221 196 215 196 H65 C59 196 56 193 56 188 Z';
const SLICE = 'M-46 0 Q-48 -25 -47 -47 C-53 -73 -32 -88 0 -87.5 C32 -88 53 -73 47 -47 Q48 -25 46 0 Z';

/**
 * A chrome toaster, with the gallery reflected in it. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function ToasterArt({slices, leaving = NO_LEAVING, onLeft, lever = 'up', children}: ToasterArtProps) {
  let {id, url} = useSvgIds();

  let slot = (index: SlotIndex) => {
    let {y, halfWidth, height} = SLOTS[index];
    let {position, message, isRaised = false, isGlowing = false, serving = 0} = slices[index];
    return (
      <>
        <rect x={CENTER - halfWidth} y={y - height + 2} width={halfWidth * 2} height={height} rx={height / 2} fill="#141312" />
        <g className="toaster-glow" data-glowing={isGlowing}>
          <rect x={CENTER - halfWidth + 3} y={y - height + 3.5} width={halfWidth * 2 - 6} height={height - 3} rx={height / 2 - 1.5} fill="#ff7a24" />
          <ellipse cx={CENTER} cy={y - 2} rx={halfWidth + 6} ry="22" fill={url('glow')} />
        </g>
        <g clipPath={url(`slot-${index}`)}>
          <SlicePlace slot={index}>
            <g key={serving} className="toaster-slice" data-slot={index} data-position={position} data-raised={isRaised} data-fresh={serving > 0}>
              <use href={`#${id}${position === 'popped' ? 'toasted' : 'fresh'}`} />
              {message && (
                <>
                  <ToastMessage slot={index} message={message} filter={url('brand')} />
                  {/* Let a touch of the crumb pores break back through the branded letters. */}
                  <path d={SLICE} fill={url('pores')} opacity="0.22" />
                </>
              )}
              {position === 'popped' && (
                <g className="toast-steam" data-slot={index} fill="none" stroke="#fffaf1" strokeWidth="2" strokeLinecap="round">
                  <path d="M-22 -84 C-13 -92 -27 -97 -19 -105 M2 -87 C-7 -95 10 -101 2 -110 M19 -85 Q26 -91 20 -98" />
                </g>
              )}
            </g>
          </SlicePlace>
          {/* On the way up, a dismissed slice is still in front of the toaster. */}
          {leaving
            .filter(slice => slice.slot === index)
            .map(slice => (
              <SlicePlace key={slice.key} slot={index}>
                <g
                  className="toaster-leaving"
                  data-side="front"
                  onAnimationEnd={event => {
                    if (event.animationName === 'slice-leave' || event.animationName === 'slice-fade') onLeft?.(slice.key);
                  }}>
                  <use href={`#${id}toasted`} />
                  <ToastMessage slot={index} message={slice.message} filter={url('brand')} />
                </g>
              </SlicePlace>
            ))}
        </g>
      </>
    );
  };

  return (
    <div className="artifact toaster-artifact">
      <svg viewBox={VIEW_BOX} data-lever={lever} aria-hidden="true">
        <defs>
          {/* Polished metal bends light and dark into bands at its rounded ends. */}
          <linearGradient id={`${id}bands`}>
            <stop offset="0%" stopColor="#1b1e19" stopOpacity="0.8" />
            <stop offset="5%" stopColor="#3b3e37" stopOpacity="0.55" />
            <stop offset="10%" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="19%" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="27%" stopColor="#fff" stopOpacity="0.15" />
            <stop offset="36%" stopColor="#1b1e19" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#1b1e19" stopOpacity="0.36" />
            <stop offset="62%" stopColor="#1b1e19" stopOpacity="0.08" />
            <stop offset="72%" stopColor="#fff" stopOpacity="0.62" />
            <stop offset="84%" stopColor="#fff" stopOpacity="0.92" />
            <stop offset="91%" stopColor="#fff" stopOpacity="0.4" />
            <stop offset="96%" stopColor="#2f322b" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1b1e19" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id={`${id}wall`} x2="0%" y2="100%">
            <stop offset="8%" stopColor="#fdfcf8" />
            <stop offset="24%" className="toaster-wall-near" />
            <stop offset="54%" className="toaster-wall-far" />
          </linearGradient>
          <linearGradient id={`${id}floor`} x2="0%" y2="100%">
            <stop offset="8%" className="toaster-floor-far" />
            <stop offset="42%" className="toaster-floor-near" />
            <stop offset="70%" stopColor="#fbf8f0" />
          </linearGradient>
          <filter id={`${id}polish`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3 1.6" />
          </filter>
          <clipPath id={`${id}body`}>
            <path d={BODY} />
          </clipPath>
          <linearGradient id={`${id}deck`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" className="toaster-wall-near" />
            <stop offset="100%" className="toaster-wall-far" />
          </linearGradient>
          <linearGradient id={`${id}chrome-top`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#dbd8d2" />
            <stop offset="100%" stopColor="#85837e" />
          </linearGradient>
          <linearGradient id={`${id}bakelite`} x2="0%" y2="100%">
            <stop offset="0%" stopColor="#353330" />
            <stop offset="55%" stopColor="#1d1c1a" />
            <stop offset="100%" stopColor="#121110" />
          </linearGradient>
          <radialGradient id={`${id}crumb`} cy="38%" r="66%">
            <stop stopColor="#fff7db" />
            <stop offset="78%" stopColor="#f9e7b8" />
            <stop offset="100%" stopColor="#dfac64" />
          </radialGradient>
          <radialGradient id={`${id}toast`} cx="49%" cy="43%" r="58%">
            <stop stopColor="#b86224" />
            <stop offset="45%" stopColor="#d58738" />
            <stop offset="82%" stopColor="#efb95d" />
            <stop offset="100%" stopColor="#c57b31" />
          </radialGradient>
          <linearGradient id={`${id}crust`} x2="0%" y2="100%">
            <stop stopColor="#b76422" />
            <stop offset="38%" stopColor="#874017" />
            <stop offset="100%" stopColor="#622e11" />
          </linearGradient>
          <pattern id={`${id}pores`} patternUnits="userSpaceOnUse" width="57" height="43" patternTransform="rotate(17)">
            <path d="M5 7q2 -2 3 0t-3 0 M15 16q-1 -3 2 -2t-2 2 M48 31q3 -3 3 0t-3 0 M21 36q2 -3 3 -1t-3 1" fill="#ffefc7" />
            <path d="M5 6q2 -2 3 0t-3 0 M15 15q-1 -3 2 -2t-2 2 M48 30q3 -3 3 0t-3 0 M21 35q2 -3 3 -1t-3 1" fill="#783b13" />
            <g stroke="#8a4318" strokeLinecap="round">
              <path d="M12 3h.6 M21 7h.2 M8 18h.3 M54 12h.5 M24 19h.2 M13 9h.2 M36 28h.2 M40 6h.6 M31 9h.3 M42 38h.3 M4 25h.3 M6 40h.8 M27 31h.1" strokeWidth="1.2" />
              <path d="M31 16l1 0.5 M48 8l0.3 -1 M11 30h.5 M42 22h1 M28 23l-0.6 0.6 M37 36h.4" strokeWidth="1.8" />
            </g>
          </pattern>
          {/* The bigger bubbles in the crumb, lit from above */}
          <pattern id={`${id}holes`} patternUnits="userSpaceOnUse" width="71" height="59" patternTransform="rotate(-11)">
            <path d="M9 12q4 -4 6 -1t-6 1 M33 7q2 -3 4 0t-4 0 M52 21q5 -3 6 0t-6 0 M22 31q3 -4 5 -1t-5 1 M61 44q3 -3 5 0t-5 0 M41 47q5 -4 7 -1t-7 1 M6 47q3 -3 4 0t-4 0" fill="#fff4d2" transform="translate(0 1)" />
            <path d="M9 12q4 -4 6 -1t-6 1 M33 7q2 -3 4 0t-4 0 M52 21q5 -3 6 0t-6 0 M22 31q3 -4 5 -1t-5 1 M61 44q3 -3 5 0t-5 0 M41 47q5 -4 7 -1t-7 1 M6 47q3 -3 4 0t-4 0" fill="#a9682c" />
          </pattern>
          <path id={`${id}slice`} d={SLICE} />
          <g id={`${id}fresh`}>
            {/* The top of the crust, behind the cut face */}
            <use href={`#${id}slice`} fill="#a5642a" stroke="#a5642a" strokeWidth="3.5" transform="translate(0 -3)" />
            <use href={`#${id}slice`} fill={url('crumb')} stroke="#cf8f4b" strokeWidth="3.2" />
            <use href={`#${id}slice`} fill={url('pores')} opacity="0.34" />
            <use href={`#${id}slice`} fill={url('holes')} opacity="0.55" />
          </g>
          <g id={`${id}toasted`}>
            <use href={`#${id}slice`} fill="#5a2a10" stroke="#5a2a10" strokeWidth="3.5" transform="translate(0 -3)" />
            <use href={`#${id}slice`} fill={url('toast')} stroke={url('crust')} strokeWidth="3.6" />
            <use href={`#${id}slice`} fill="none" stroke="#f2ac51" strokeOpacity="0.65" strokeWidth="1.3" transform="translate(0 -2) scale(0.945 0.945)" />
            <use href={`#${id}slice`} fill={url('pores')} opacity="0.4" />
            <use href={`#${id}slice`} fill={url('holes')} opacity="0.45" />
          </g>
          <radialGradient id={`${id}glow`}>
            <stop offset="0%" stopColor="#ff7a24" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ff7a24" stopOpacity="0" />
          </radialGradient>
          {/* Soft scorch halo and organic edge wobble so messages look toasted into the crumb. */}
          <filter id={`${id}brand`} x="-15%" y="-25%" width="130%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.18 0.22" numOctaves="2" seed="7" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="char" />
            <feGaussianBlur in="char" stdDeviation="1.45" result="halo-blur" />
            <feFlood floodColor="#a84710" floodOpacity="0.62" result="halo-tint" />
            <feComposite in="halo-tint" in2="halo-blur" operator="in" result="halo" />
            <feGaussianBlur in="char" stdDeviation="0.32" result="soft-char" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="soft-char" />
            </feMerge>
          </filter>
          <ShadowFilters id={id} />
          {([0, 1] as const).map(index => (
            <clipPath key={index} id={`${id}slot-${index}`}>
              <rect x="-160" y="-300" width="600" height={300 + SLOTS[index].y} />
            </clipPath>
          ))}
        </defs>

        {/* Soft contact shadow on the matte white plinth top */}
        <ellipse cx={CENTER} cy="206" rx="92" ry="7" fill="#141413" opacity="0.2" filter={url('contact')} />
        <ellipse cx={CENTER} cy="205.5" rx="80" ry="3.5" fill="#141413" opacity="0.3" filter={url('contact-close')} />

        {/* On the way down, a dismissed slice falls behind the toaster. */}
        {leaving.map(slice => (
          <SlicePlace key={slice.key} slot={slice.slot}>
            <g className="toaster-leaving" data-side="back">
              <use href={`#${id}toasted`} />
              <ToastMessage slot={slice.slot} message={slice.message} filter={url('brand')} />
            </g>
          </SlicePlace>
        ))}

        {/* Top deck and its two slots, one behind the other */}
        <path d="M70 102 C70 84 78 74 95 74 H185 C202 74 210 84 210 102 V106 H70 Z" fill={url('deck')} stroke="#7f807a" strokeWidth="0.7" />
        {slot(1)}
        {slot(0)}

        {/* Pure streamlined chrome body, with a bright highlight along its shoulder */}
        <g clipPath={url('body')}>
          {/* The far side of the room, out of focus: the wall, a doorway, and the floor below a dark horizon */}
          <g filter={url('polish')}>
            <rect x="40" y="84" width="200" height="124" fill={url('wall')} />
            <rect x="92" y="112" width="9" height="46" fill="#ffe0b0" opacity="0.7" />
            <path d="M40 150 Q140 163 240 150 V210 H40 Z" fill={url('floor')} />
            <path className="toaster-horizon" d="M40 149 Q140 162 240 149" />
          </g>
          <rect x="50" y="94" width="180" height="104" fill={url('bands')} />
        </g>
        <path d={BODY} fill="none" stroke="#7f807a" />
        <path d="M80 98.6 C84 97.8 88 97.6 94 97.6 H186 C192 97.6 196 97.8 200 98.6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.92" />

        {/* Subtle Art Deco horizontal skirt lines */}
        {[166, 175].map(y => (
          <g key={y} strokeWidth="1.2">
            <path d={`M57.5 ${y}H222.5`} stroke="#474642" opacity="0.45" />
            <path d={`M57.5 ${y + 2}H222.5`} stroke="#fff" opacity="0.7" />
          </g>
        ))}

        {/* The carriage rides inside the shoulder, behind a rolled metal bezel. */}
        <rect x="211" y="112" width="9" height="61" rx="4.5" fill={url('chrome-top')} stroke="#5f5a53" strokeWidth="0.6" />
        <rect x="212.5" y="113.5" width="6" height="58" rx="3" fill="#262422" />
        <path d="M217 117V168" stroke="#706b64" strokeWidth="1.2" />
        <g className="toaster-lever">
          <rect x="213" y="117" width="24" height="6.5" rx="2" fill={url('chrome-top')} stroke="#565450" strokeWidth="0.6" />
          <rect x="228" y="111.5" width="34" height="17" rx="5.5" fill={url('bakelite')} />
          <path d="M232 115 Q233 114 235 114 H256" fill="none" stroke="#ffffff" opacity="0.22" strokeLinecap="round" />
        </g>

        {/* Matte black bakelite base and feet */}
        <rect x="52" y="188" width="176" height="11" rx="4" fill={url('bakelite')} />
        <path d="M68 199H90L86 206H72ZM190 199H212L208 206H194Z" fill="#181716" />
      </svg>
      {children}
    </div>
  );
}

/** Puts a slice where it stands once popped. Everything else it does is relative to that. */
function SlicePlace({slot, children}: {slot: SlotIndex; children: ReactNode}) {
  let {popped, scale} = SLOTS[slot];
  return <g transform={`translate(${CENTER} ${popped}) scale(${scale})`}>{children}</g>;
}

/** Browned into the crumb by the heating element. Only the top of the back slice shows, so that one goes on a single line. */
function ToastMessage({slot, message, filter}: {slot: SlotIndex; message: string; filter: string}) {
  let lastSpace = message.lastIndexOf(' ');
  let lines = slot === 0 && lastSpace !== -1 ? [message.slice(0, lastSpace), message.slice(lastSpace + 1)] : [message];
  return (
    <text className="toast-message" data-slot={slot} textAnchor="middle" filter={filter}>
      {lines.map((line, index) => (
        <tspan key={index} x="0" y={slot === 0 ? -56 + index * 16.5 : -69.5}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** The toaster at rest in the gallery. */
export function ToasterPreview({isActive}: {isActive: boolean}) {
  return (
    <ToasterArt
      slices={[
        {position: 'peek', isRaised: isActive},
        {position: 'peek', isRaised: isActive}
      ]}
    />
  );
}
