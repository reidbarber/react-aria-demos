import {useId, type CSSProperties} from 'react';
import {BODY, ChameleonSilhouette, STRIPES} from '../demos/in-plain-sight/ChameleonSilhouette';
import {WindowCat} from '../demos/all-hours/WindowCat';
import {litPath} from '../demos/just-a-phase/moonPhase';
import {MoonSurface} from '../shared/MoonSurface';

// Covers are drawn in cqw, hundredths of their own width, so they look the same at any size.

/** The S's sides: many copies of it, close enough together to look solid when zoomed in. */
const sides = Array.from({length: 40}, (_, i) => `${-0.25 * (i + 1)}cqw ${0.2 * (i + 1)}cqw ${i < 24 ? '#ff5a36' : '#d8330f'}`).join(', ');

/** The S from the page inside: white in front, red down its sides, and its black shadow. */
export function CastOfCharactersCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <span className="cover-art shadow-art" aria-hidden="true">
        <span>S</span>
        <span style={{textShadow: sides}}>S</span>
      </span>
    </>
  );
}

export function PullYourWeightCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <span className="cover-art letter-art" aria-hidden="true">
        R
        <i />
        <i />
        <i />
      </span>
    </>
  );
}

export function ChoiceWordsCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <span className="cover-art words-art" aria-hidden="true">
        <span>here</span>
        <span>there</span>
        <span>home</span>
      </span>
    </>
  );
}

export function CordProgressionCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <svg className="cover-art cord-art" aria-hidden="true" viewBox="0 0 100 133.34">
        <circle cx="54" cy="114" r="13" fill="#ffc800" />
        <circle cx="54" cy="114" r="7.4" fill="var(--ink)" />
        <path d="M104 38C84 62 52 44 54 78" fill="none" stroke="#ff4b1f" strokeWidth="5" />
        <path d="M51.4 100h5.2v14a2 2 0 0 1-2 2h-1.2a2 2 0 0 1-2-2z" fill="var(--cream)" />
        <rect x="47" y="80" width="14" height="22" rx="2.4" fill="#ff4b1f" />
        <rect x="50" y="74" width="8" height="8" rx="2" fill="var(--ink)" />
      </svg>
    </>
  );
}

/** The chameleon from the page inside, not quite the right green yet. */
export function InPlainSightCover({title}: {title: string}) {
  let id = useId();
  return (
    <>
      <span className="cover-title">{title}</span>
      <svg className="cover-art" aria-hidden="true" viewBox="0 0 100 133.34">
        <g transform="translate(54.5 82) scale(1.28)">
          <path d="M-46 24C-20 19 0 22 40 17" fill="none" stroke="var(--ink)" strokeWidth="4" />
          <ChameleonSilhouette color="color-mix(in srgb, var(--bg) 88%, var(--ink))" />
          <clipPath id={id}>
            <path d={BODY} />
          </clipPath>
          <path d={STRIPES} clipPath={`url(#${id})`} fill="var(--ink)" opacity="0.1" />
          <circle cx="19" cy="-12" r="5.8" fill="var(--ink)" opacity="0.14" />
          <circle cx="19" cy="-12" r="4.2" fill="var(--cream)" />
          <circle cx="17.8" cy="-13.4" r="2.2" fill="var(--ink)" />
          <path d="M28.5-5.5C24-3.5 18-3.5 14-6.5" fill="none" stroke="var(--ink)" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </svg>
    </>
  );
}

/** [x, y, radius, color, its darker lines] */
const COINS = [
  [41, 110, 15, '#d9dde0', '#98a2a8'],
  [70, 114, 11, '#e08a4e', '#a95a28']
] as const;

export function LooseChangeCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <svg className="cover-art" aria-hidden="true" viewBox="0 0 100 133.34">
        <g transform="translate(55 69) rotate(-14)">
          <path d="M-36-13C-20-24 14-4 36-17V15C14 28-20 8-36 19Z" fill="#c9ecc6" />
          <path d="M-32.5-10.5C-18-18.5 13-1 32.5-11.5V12.5C13 22.5-18 5-32.5 13.5Z" fill="none" stroke="var(--bg)" strokeWidth="1" />
          <ellipse cy="1" rx="9.5" ry="11" fill="var(--bg)" transform="skewY(9)" />
        </g>
        {COINS.map(([x, y, r, color, line]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r={r} fill={color} stroke="var(--bg)" strokeWidth="1.5" />
            <circle r={r * 0.76} fill="none" stroke={line} strokeWidth="1" />
            <path d={STAR} fill={line} transform={`rotate(${x}) scale(${r * 0.46})`} />
          </g>
        ))}
      </svg>
    </>
  );
}

const STAR = `M${Array.from({length: 10}, (_, i) => {
  let [angle, r] = [(i / 5 - 0.5) * Math.PI, i % 2 ? 0.42 : 1];
  return `${(r * Math.cos(angle)).toFixed(3)} ${(r * Math.sin(angle)).toFixed(3)}`;
}).join('L')}Z`;

/** Everyone's asleep but the cat. */
export function AllHoursCover({title}: {title: string}) {
  return (
    <>
      <span className="cover-title">{title}</span>
      <svg className="cover-art" aria-hidden="true" viewBox="0 0 100 133.34">
        <path d="M86 12h.1M91 47h.1M14 52h.1M9 74h.1M22 41h.1M78 34h.1" stroke="var(--cream)" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M14 78L54 40L94 78z" fill="#1d1138" />
        <path d="M20 76h68v58H20z" fill="#5a4397" />
        {[0, 1, 2, 3].map(i => {
          let isLit = i === 3;
          return (
            <g key={i} transform={`translate(${i % 2 ? 58 : 28} ${i < 2 ? 80 : 108})`}>
              <path d="M0 0h22v22H0z" fill={isLit ? '#ffd25e' : '#2a1950'} />
              {isLit && <WindowCat />}
              {!isLit && <path d="M11 0v22M0 9h22" stroke="#5a4397" strokeWidth="1.8" />}
            </g>
          );
        })}
      </svg>
    </>
  );
}

export function JustAPhaseCover({title}: {title: string}) {
  let id = useId();
  let lit = litPath(62);
  return (
    <>
      <span className="cover-title">{title}</span>
      <svg className="cover-art" aria-hidden="true" viewBox="0 0 100 133.34" style={{'--sun': 1} as CSSProperties}>
        <clipPath id={id}>
          <path d={lit} />
        </clipPath>
        <g transform="translate(54 86) scale(37)">
          <circle r="1" fill="#2c3569" />
          <MoonSurface isLit={false} />
          <path d={lit} fill="var(--cream)" />
          <g clipPath={`url(#${id})`}>
            <MoonSurface isLit />
          </g>
        </g>
      </svg>
    </>
  );
}
