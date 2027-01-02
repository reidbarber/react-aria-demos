import type {CSSProperties, ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {LIMIT} from './meter';
import './parking-meter.css';

interface ParkingMeterArtProps {
  minutes?: number;
  /** How many have gone in. */
  nickels?: number;
  /** The nickel standing in the slot. */
  coin?: 'waiting' | 'nudged' | 'pressed';
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

const CENTER = 140;
/** Where the needle turns, centered in the glass arch. */
const PIVOT = 78;
const SLOT = {x: 126, y: 116};

/** Rounded at the top like the dial in it, and narrowing down to the post. */
const HEAD = 'M89 78A51 51 0 0 1 191 78V98C191 118 184 130 176 142C171 150 167 156 158 156H122C113 156 109 150 104 142C96 130 89 118 89 98Z';
const GLASS = 'M99 84V78A41 41 0 0 1 181 78V84Q181 87 178 87H102Q99 87 99 84Z';

/** From 9 o'clock for none, around to 3 o'clock for a full hour. */
const toAngle = (minutes: number) => (minutes / LIMIT) * 160 - 80;

/**
 * A parking meter off the street, cut down to stand on a plinth. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function ParkingMeterArt({minutes = 0, nickels = 0, coin = 'waiting', children}: ParkingMeterArtProps) {
  let {id, url} = useSvgIds();

  return (
    <div className="artifact parking-meter-artifact" data-expired={minutes === 0}>
      <svg viewBox={VIEW_BOX} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}enamel`}>
            <stop stopColor="#26353f" />
            <stop offset="14%" stopColor="#7e98a6" />
            <stop offset="34%" stopColor="#5f7b8b" />
            <stop offset="72%" stopColor="#3f5866" />
            <stop offset="100%" stopColor="#1f2c35" />
          </linearGradient>
          <linearGradient id={`${id}shade`} x2="0%" y2="100%">
            <stop stopColor="#fff" stopOpacity="0.34" />
            <stop offset="30%" stopColor="#fff" stopOpacity="0" />
            <stop offset="70%" stopColor="#0d151a" stopOpacity="0" />
            <stop offset="100%" stopColor="#0d151a" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${id}chrome`} x2="0%" y2="100%">
            <stop stopColor="#ffffff" />
            <stop offset="45%" stopColor="#b9b7b2" />
            <stop offset="60%" stopColor="#7c7a75" />
            <stop offset="100%" stopColor="#dedcd7" />
          </linearGradient>
          <linearGradient id={`${id}pipe`}>
            <stop stopColor="#4b4a47" />
            <stop offset="24%" stopColor="#f1f0ec" />
            <stop offset="52%" stopColor="#a3a19c" />
            <stop offset="80%" stopColor="#63615d" />
            <stop offset="100%" stopColor="#3b3a38" />
          </linearGradient>
          <linearGradient id={`${id}face`} x2="0%" y2="100%">
            <stop stopColor="#fffaf0" />
            <stop offset="100%" stopColor="#ece2ca" />
          </linearGradient>
          <linearGradient id={`${id}glare`} x2="70%" y2="100%">
            <stop stopColor="#fff" stopOpacity="0.55" />
            <stop offset="42%" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="43%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}plate`} x2="0%" y2="100%">
            <stop stopColor="#2f2e2c" />
            <stop offset="100%" stopColor="#1a1918" />
          </linearGradient>
          <linearGradient id={`${id}expired`} x2="0%" y2="100%">
            <stop stopColor="#943f39" />
            <stop offset="100%" stopColor="#722a26" />
          </linearGradient>
          <radialGradient id={`${id}nickel`} cx="36%" cy="30%" r="80%">
            <stop stopColor="#ffffff" />
            <stop offset="45%" stopColor="#d3d1cb" />
            <stop offset="100%" stopColor="#8d8a83" />
          </radialGradient>
          <clipPath id={`${id}glass`}>
            <path d={GLASS} />
          </clipPath>
          {/* Everything above the slot. What's below it has gone in. */}
          <clipPath id={`${id}slot`}>
            <rect x={SLOT.x - 20} y={SLOT.y - 40} width="40" height="40" />
          </clipPath>
          <ShadowFilters id={id} />
        </defs>

        {/* The post, bolted to the plinth */}
        <ellipse cx={CENTER} cy="205" rx="42" ry="5.5" fill="#141413" opacity="0.26" filter={url('contact')} />
        <ellipse cx={CENTER} cy="205" rx="32" ry="3.4" fill="#141413" opacity="0.45" filter={url('contact-close')} />
        <path d="M110 199.5V202.5A30 4.2 0 0 0 170 202.5V199.5Z" fill={url('pipe')} stroke="#3b3a38" strokeWidth="0.5" />
        <ellipse cx={CENTER} cy="199.5" rx="30" ry="4.2" fill="#c9c7c2" stroke="#6d6b66" strokeWidth="0.5" />
        {[-21, 21].map(x => (
          <g key={x} transform={`translate(${CENTER + x} 199.4)`}>
            <ellipse rx="3.2" ry="1.4" fill="#6d6b66" stroke="#3b3a38" strokeWidth="0.4" />
            <ellipse cy="-0.25" rx="2.3" ry="0.85" fill="#d9d7d2" />
            <path d="M-1.5 -0.25H1.5" stroke="#4b4a47" strokeWidth="0.45" />
          </g>
        ))}
        <path d="M129 160H151V199.5A11 1.6 0 0 1 129 199.5Z" fill={url('pipe')} />
        <rect x="129" y="160" width="22" height="7" fill="#141413" opacity="0.35" />
        <rect x="122" y="153" width="36" height="9.5" rx="2.4" fill={url('pipe')} stroke="#3b3a38" strokeWidth="0.5" />

        {/* The head, in two castings with a seam between them */}
        <path d={HEAD} fill={url('enamel')} stroke="#1b262d" strokeWidth="0.8" />
        <path d={HEAD} fill={url('shade')} />
        <path d="M94 74A46.5 46.5 0 0 1 128 32.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M89.3 93.4H190.7" stroke="#16202a" strokeWidth="0.9" opacity="0.7" />
        <path d="M89.3 94.5H190.7" stroke="#fff" strokeWidth="0.5" opacity="0.35" />

        {/* The dial, behind glass */}
        <path d={GLASS} fill={url('face')} stroke={url('chrome')} strokeWidth="4.4" />
        <path d={GLASS} fill="none" stroke="#35332f" strokeWidth="0.5" />
        <g clipPath={url('glass')}>
          {Array.from({length: 13}, (_, index) => index * 5).map(mark => (
            <path
              key={mark}
              d={mark % 15 ? 'M0 -38.4V-36' : 'M0 -38.4V-34.2'}
              transform={`translate(${CENTER} ${PIVOT}) rotate(${toAngle(mark)})`}
              stroke="#22211f"
              strokeWidth={mark % 15 ? 0.7 : 1.3}
            />
          ))}
          {[0, 15, 30, 45, 60].map(mark => {
            let angle = (toAngle(mark) * Math.PI) / 180;
            return (
              <text key={mark} className="parking-number" x={CENTER + 29.2 * Math.sin(angle)} y={PIVOT - 29.2 * Math.cos(angle) + 2.2} textAnchor="middle">
                {mark}
              </text>
            );
          })}
          <text className="parking-unit" x={CENTER} y={PIVOT + 7.2} textAnchor="middle">
            MINUTES
          </text>
          <g transform={`translate(${CENTER} ${PIVOT})`}>
            <g className="parking-needle" style={{rotate: `${toAngle(minutes)}deg`} as CSSProperties}>
              <path d="M-1.4 3L-0.45 -24H0.45L1.4 3Z" fill="#b3261e" />
            </g>
            <circle r="2.7" fill="#22211f" />
          </g>
          {/* Comes up in front of the dial when the time runs out */}
          <g className="parking-flag">
            <rect x="98" y="68" width="84" height="20" fill={url('expired')} />
            <path d="M98 68.5H182" stroke="#bf7b74" opacity="0.65" />
            <text x={CENTER} y="80.6" textAnchor="middle">
              EXPIRED
            </text>
          </g>
          <path d={GLASS} fill="#ece6d8" opacity="0.1" />
          <path d={GLASS} fill={url('glare')} />
        </g>

        {/* Where the nickels go, and the handle that winds the clock */}
        <rect x="109" y="98" width="62" height="33" rx="4" fill={url('plate')} stroke={url('chrome')} strokeWidth="1.6" />
        <rect x={SLOT.x - 10.5} y={SLOT.y - 1.6} width="21" height="3.2" rx="1.2" fill="#000" stroke="#8d8a83" strokeWidth="0.7" />
        <g clipPath={url('slot')}>
          <g transform={`translate(${SLOT.x} ${SLOT.y - 5.5})`}>
            {nickels > 0 && (
              <g key={`in-${nickels}`} className="parking-coin" data-position="in">
                <Nickel fill={url('nickel')} />
              </g>
            )}
            <g key={nickels} className="parking-coin" data-position={coin} data-fresh={nickels > 0}>
              <Nickel fill={url('nickel')} />
            </g>
          </g>
        </g>
        <text className="parking-rate" x={SLOT.x} y="126.4" textAnchor="middle">
          5¢ 15 MIN
        </text>
        <circle cx="156" cy="114" r="10" fill={url('chrome')} stroke="#4b4a47" strokeWidth="0.5" />
        <g transform="translate(156 114)">
          <g key={nickels} className="parking-handle" data-turning={nickels > 0}>
            <path d="M-2.4 -9.6Q0 -11 2.4 -9.6L1.8 0L2.4 9.6Q0 11 -2.4 9.6L-1.8 0Z" fill="#35332f" stroke="#141413" strokeWidth="0.4" />
            <path d="M-1.2 -8.8L-0.9 8.8" stroke="#fff" strokeWidth="0.6" opacity="0.4" />
          </g>
        </g>

        {/* The lock on the cash box */}
        <circle cx={CENTER} cy="143" r="6.4" fill={url('chrome')} stroke="#35332f" strokeWidth="0.5" />
        <circle cx={CENTER} cy="143" r="4.2" fill="#8d8a83" stroke="#4b4a47" strokeWidth="0.4" />
        <path d="M140 140.6V145.4" stroke="#141413" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
}

function Nickel({fill}: {fill: string}) {
  return (
    <>
      <circle r="8.6" fill={fill} stroke="#6d6a63" strokeWidth="0.5" />
      <circle r="7.2" fill="none" stroke="#7f7c75" strokeWidth="0.4" />
      <text className="parking-nickel" y="1" textAnchor="middle">
        5¢
      </text>
    </>
  );
}

/** The meter in the gallery, out of time. The nickel bobs up when you come near. */
export function ParkingMeterPreview({isActive}: {isActive: boolean}) {
  return <ParkingMeterArt coin={isActive ? 'nudged' : 'waiting'} />;
}
