import type {ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {useGalleryLights} from '../../shared/galleryLights';
import './light-switch.css';

interface LightSwitchArtProps {
  isOn: boolean;
  /** Leaning toward the other side, before it snaps over. */
  lean?: 'hovered' | 'pressed';
  /** The real control, laid over the drawing. */
  children?: ReactNode;
}

const CENTER = 140;
/** The middle of the plate, which the toggle swings around. */
const PIVOT = 62;

/**
 * An ordinary wall switch, on an ordinary wall. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function LightSwitchArt({isOn, lean, children}: LightSwitchArtProps) {
  let {id, url} = useSvgIds();

  return (
    <div className="artifact light-switch-artifact" data-on={isOn} data-lean={lean}>
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}bevel`} x2="45%" y2="100%">
            <stop stopColor="#fffdf4" />
            <stop offset="45%" stopColor="#efe5cd" />
            <stop offset="100%" stopColor="#c3b594" />
          </linearGradient>
          <linearGradient id={`${id}plate`} x2="45%" y2="100%">
            <stop stopColor="#fbf5e5" />
            <stop offset="55%" stopColor="#f2e9d3" />
            <stop offset="100%" stopColor="#e4d8bb" />
          </linearGradient>
          <radialGradient id={`${id}screw`} cx="38%" cy="30%" r="75%">
            <stop stopColor="#fffaf0" />
            <stop offset="55%" stopColor="#e6dabd" />
            <stop offset="100%" stopColor="#a89a78" />
          </radialGradient>
          <linearGradient id={`${id}shaft`}>
            <stop stopColor="#cbbd99" />
            <stop offset="24%" stopColor="#fffaf0" />
            <stop offset="72%" stopColor="#f3ead4" />
            <stop offset="100%" stopColor="#b9aa85" />
          </linearGradient>
          <linearGradient id={`${id}shade`} x2="0%" y2="100%">
            <stop stopColor="#4a3a1c" stopOpacity="0" />
            <stop offset="100%" stopColor="#4a3a1c" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`${id}tip`} x2="0%" y2="100%">
            <stop stopColor="#fffefa" />
            <stop offset="60%" stopColor="#f6eeda" />
            <stop offset="100%" stopColor="#cfc19c" />
          </linearGradient>
          <linearGradient id={`${id}neon`} x2="0%" y2="100%">
            <stop stopColor="#ffc46b" />
            <stop offset="50%" stopColor="#ff8a2e" />
            <stop offset="100%" stopColor="#ffb457" />
          </linearGradient>
          <radialGradient id={`${id}glow`}>
            <stop stopColor="#ff9a3c" stopOpacity="0.8" />
            <stop offset="35%" stopColor="#ff7f22" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#ff7f22" stopOpacity="0" />
          </radialGradient>
          <ShadowFilters id={id} />
        </defs>

        <g className="light-switch-mount">
          {/* Its shadow on the wall, lit from above */}
          <rect x="105" y="10" width="70" height="116" rx="4" fill="#141413" opacity="0.34" filter={url('contact')} />
          <rect x="103.5" y="5" width="73" height="118" rx="3.6" fill="#141413" opacity="0.4" filter={url('contact-close')} />

          {/* The cover plate, with a beveled edge tucked cleanly inside its rounded corners */}
          <rect x="103.5" y="3" width="73" height="118" rx="3.4" fill={url('bevel')} stroke="#8f8262" strokeWidth="0.5" />
          <path d="M107 3.7H173" fill="none" stroke="#fffdf6" strokeWidth="0.9" strokeLinecap="round" opacity="0.85" />
          <rect x="108" y="7.5" width="64" height="109" rx="1.8" fill={url('plate')} />
          <path d="M108.4 115.6V9.4Q108.4 7.9 110 7.9H171.4" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.9" />
          <path d="M171.7 9V114.6Q171.7 116.2 170 116.2H109" fill="none" stroke="#a89a78" strokeWidth="0.7" opacity="0.7" />
          {[-31, 31].map((offset, index) => (
            <g key={offset} transform={`translate(${CENTER} ${PIVOT + offset}) rotate(${index ? 84 : 97})`}>
              <circle r="4" fill="#7d6f4f" opacity="0.5" />
              <circle r="3.4" fill={url('screw')} stroke="#8f8262" strokeWidth="0.35" />
              <path d="M-2.8 0H2.8" stroke="#5f5336" strokeWidth="0.9" />
            </g>
          ))}
          <rect x="133.6" y={PIVOT - 13} width="12.8" height="26" rx="1.3" fill="#7d6f4f" />
          <rect x="134.4" y={PIVOT - 12.2} width="11.2" height="24.4" rx="0.8" fill="#cdbf9b" />
          <path d={`M134.8 ${PIVOT + 12}V${PIVOT - 11.6}H145.4`} fill="none" stroke="#4a3a1c" strokeWidth="1.2" opacity="0.55" />
        </g>

        {/* A neon lamp inside the toggle helps you find it in the dark */}
        <circle className="light-switch-neon" cx={CENTER} cy={PIVOT + 9} r="46" fill={url('glow')} />

        {/* Tipping toward you as it goes over, so each side of it shortens, and then the other appears */}
        <g transform={`translate(${CENTER} ${PIVOT})`}>
          {(['up', 'down'] as const).map(side => (
            <g key={side} className="light-switch-shaft" data-side={side}>
              <path d={SHAFT[side]} fill={url('shaft')} stroke="#7d6f4f" strokeWidth="0.4" />
              <path className="light-switch-shade" d={SHAFT[side]} fill={url('shade')} />
              <path className="light-switch-neon" d={SHAFT[side]} fill={url('neon')} />
              <text y={side === 'up' ? -4.6 : 7.4} textAnchor="middle">
                {side === 'up' ? 'ON' : 'OFF'}
              </text>
            </g>
          ))}
          <g className="light-switch-tip">
            <rect x="-6" y="-3.8" width="12" height="7.6" rx="2.7" fill={url('tip')} stroke="#7d6f4f" strokeWidth="0.4" />
            <rect className="light-switch-neon" x="-6" y="-3.8" width="12" height="7.6" rx="2.7" fill={url('neon')} />
            <path d="M-3.4 -2.4H3.4" stroke="#fff" strokeWidth="0.8" strokeLinecap="round" opacity="0.85" />
          </g>
        </g>
      </svg>
      {children}
    </div>
  );
}

/** Drawn from the pivot, getting wider as it comes toward you. */
const SHAFT = {
  up: 'M-4.4 1.5 L-5.6 -14 H5.6 L4.4 1.5 Z',
  down: 'M-4.4 -1.5 L-5.6 14 H5.6 L4.4 -1.5 Z'
};

/** The switch in the gallery, which is the way you left it. It leans when you come near. */
export function LightSwitchPreview({isActive}: {isActive: boolean}) {
  let {isSelected} = useGalleryLights();
  return <LightSwitchArt isOn={isSelected} lean={isActive ? 'hovered' : undefined} />;
}
