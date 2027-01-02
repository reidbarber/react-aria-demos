import type {ReactNode} from 'react';
import {useSvgIds, VIEW_BOX} from '../../shared/drawing';
import {ShadowFilters} from '../../shared/ShadowFilters';
import {INITIAL_SERVICE, type DishId, type Service} from './dishes';
import './bistro.css';

interface BistroArtProps {
  service?: Service;
  /** The front of the menu. */
  cover?: 'closed' | 'ajar' | 'open';
  /** The cloche is up a little, to let you see there's something under it. */
  isPeeking?: boolean;
  /** The real controls, laid over the drawing. */
  children?: ReactNode;
}

const PLATE = {x: 176, y: 194};

/**
 * A table for one: a menu, and a cloche hanging from a wire. The gallery and the exhibit share this
 * drawing, so zooming in is the same picture getting bigger.
 */
export function BistroArt({service = INITIAL_SERVICE, cover = 'closed', isPeeking = false, children}: BistroArtProps) {
  let {id, url} = useSvgIds();
  let {dish, cleared, count} = service;

  return (
    <div className="artifact bistro-artifact" data-serving={count === 0 ? 'none' : count === 1 ? 'first' : 'next'} data-peeking={isPeeking}>
      <svg viewBox={VIEW_BOX} data-cover={cover} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}silver`}>
            <stop stopColor="#8b8a88" />
            <stop offset="9%" stopColor="#e9e8e5" />
            <stop offset="22%" stopColor="#ffffff" />
            <stop offset="37%" stopColor="#c4c2be" />
            <stop offset="55%" stopColor="#6c6a67" />
            <stop offset="71%" stopColor="#d9d7d3" />
            <stop offset="86%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#7a7876" />
          </linearGradient>
          <linearGradient id={`${id}dome`} x2="0%" y2="100%">
            <stop stopColor="#fff" stopOpacity="0.75" />
            <stop offset="34%" stopColor="#fff" stopOpacity="0" />
            <stop offset="74%" stopColor="#2c2a28" stopOpacity="0" />
            <stop offset="100%" stopColor="#2c2a28" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${id}rim`} x2="0%" y2="100%">
            <stop stopColor="#ffffff" />
            <stop offset="45%" stopColor="#a5a39f" />
            <stop offset="100%" stopColor="#eceae6" />
          </linearGradient>
          <linearGradient id={`${id}wire`} x2="0%" y2="100%">
            <stop stopColor="#23211f" stopOpacity="0" />
            <stop offset="35%" stopColor="#23211f" />
          </linearGradient>
          <linearGradient id={`${id}wire-shine`} x2="0%" y2="100%">
            <stop stopColor="#e9e6de" stopOpacity="0" />
            <stop offset="35%" stopColor="#e9e6de" />
          </linearGradient>
          <radialGradient id={`${id}porcelain`} cy="38%">
            <stop stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f5f2ec" />
            <stop offset="100%" stopColor="#d9d4ca" />
          </radialGradient>
          <linearGradient id={`${id}leather`} x2="100%" y2="100%">
            <stop stopColor="#a02b34" />
            <stop offset="45%" stopColor="#821f29" />
            <stop offset="100%" stopColor="#5b131c" />
          </linearGradient>
          <linearGradient id={`${id}gold`} x2="100%" y2="100%">
            <stop stopColor="#fbe6a8" />
            <stop offset="50%" stopColor="#d2a550" />
            <stop offset="100%" stopColor="#f0d28a" />
          </linearGradient>
          <linearGradient id={`${id}page`}>
            <stop stopColor="#d9cba9" />
            <stop offset="25%" stopColor="#fbf4e2" />
            <stop offset="100%" stopColor="#f3e8cd" />
          </linearGradient>
          <ShadowFilters id={id} />
        </defs>

        <ellipse cx="66" cy="205" rx="38" ry="5" fill="#141413" opacity="0.24" filter={url('contact')} />
        <ellipse cx={PLATE.x} cy="205" rx="66" ry="6" fill="#141413" opacity="0.24" filter={url('contact')} />
        <ellipse cx={PLATE.x} cy="204" rx="50" ry="3.6" fill="#141413" opacity="0.4" filter={url('contact-close')} />

        {/* The menu, standing open just enough to stay up */}
        <g>
          <path d="M88 102L106 107V200L88 205Z" fill="#450d15" stroke="#350910" strokeWidth="0.6" strokeLinejoin="round" />
          <path d="M34 103H90V204H34Z" fill={url('page')} stroke="#a89567" strokeWidth="0.5" />
          <path d="M46 117H78M52 124H72M44 138H80M44 146H80M44 154H80M44 162H80M50 178H74M50 185H74" stroke="#b09d74" strokeWidth="1.1" />
        </g>
        <g className="bistro-cover">
          <rect x="32" y="101" width="58" height="104.5" rx="1.6" fill={url('leather')} stroke="#450d15" strokeWidth="0.7" />
          <path d="M35 101V205.5" stroke="#3d0a12" strokeWidth="1" opacity="0.5" />
          <path d="M33.2 102.4H89" stroke="#dd7f80" strokeWidth="0.7" opacity="0.7" />
          <g className="bistro-cover-front">
            <rect x="39" y="107" width="45" height="92.5" rx="0.8" fill="none" stroke={url('gold')} strokeWidth="1" />
            <rect x="41.2" y="109.2" width="40.6" height="88.1" rx="0.5" fill="none" stroke={url('gold')} strokeWidth="0.45" />
            <text x="61.5" y="146" textAnchor="middle" fill={url('gold')}>
              Menu
            </text>
            <g fill="none" stroke="#e5bd68" strokeWidth="0.8" strokeLinecap="round">
              <path d="M50 154.5H57.5M65.5 154.5H73" />
              <path d="M61.5 152.2L63.8 154.5L61.5 156.8L59.2 154.5Z" />
              {/* A fork and a knife */}
              <path d="M57 168V173Q57 175.4 59 175.4T61 173V168M59 168V186M66 186V168Q63.6 171 64 178H66" />
            </g>
          </g>
        </g>

        {/* Silver tray and porcelain plate */}
        <ellipse cx={PLATE.x} cy="199.5" rx="65" ry="6.4" fill="#6d6b68" />
        <ellipse cx={PLATE.x} cy="198" rx="65" ry="6.4" fill={url('silver')} stroke="#6d6b68" strokeWidth="0.5" />
        <ellipse cx={PLATE.x} cy="197.4" rx="60" ry="5" fill="#8f8d89" opacity="0.55" />
        <ellipse cx={PLATE.x} cy="195.6" rx="57" ry="6.2" fill="#b9b3a7" />
        <ellipse cx={PLATE.x} cy="194.4" rx="57" ry="6.2" fill={url('porcelain')} stroke="#c9c2b4" strokeWidth="0.4" />
        <ellipse cx={PLATE.x} cy="194.4" rx="54" ry="5.5" fill="none" stroke="#2f5a8c" strokeWidth="0.8" />
        <ellipse cx={PLATE.x} cy="194.6" rx="45" ry="4" fill="#fffefb" stroke="#ddd7cb" strokeWidth="0.4" />

        <g key={count} transform={`translate(${PLATE.x} ${PLATE.y})`}>
          {cleared && (
            <g className="bistro-dish" data-cleared="true">
              <DishArt dish={cleared} shadow={url('contact-close')} />
            </g>
          )}
          {dish && (
            <g className="bistro-dish">
              <DishArt dish={dish} shadow={url('contact-close')} />
              <g className="bistro-steam" fill="none" stroke="#fffaf1" strokeWidth="2.4" strokeLinecap="round">
                {STEAMING.has(dish) && <path d="M-14 -46C-6 -54 -21 -60 -12 -70M2 -48C-7 -57 11 -63 2 -75M17 -46Q25 -54 17 -62" />}
              </g>
            </g>
          )}
          <g className="bistro-cloche">
            <g className="bistro-peek">
              {/* The wire goes up past the top of the screen, and out of sight from across the gallery */}
              <g className="bistro-wire">
                <rect x="-0.75" y="-470" width="1.5" height="399" fill={url('wire')} />
                <rect x="-0.4" y="-470" width="0.5" height="399" fill={url('wire-shine')} />
              </g>
              <circle cy="-69" r="2.6" fill="none" stroke="#23211f" strokeWidth="1.5" />
              <circle cy="-69" r="2.6" fill="none" stroke="#e9e6de" strokeWidth="0.4" />
              <g className="bistro-dome">
                <path d="M-51 1C-51 -38 -29 -54 0 -54S51 -38 51 1Q30 6.4 0 6.4T-51 1Z" fill={url('silver')} stroke="#5e5c59" strokeWidth="0.7" />
                <path d="M-51 1C-51 -38 -29 -54 0 -54S51 -38 51 1Q30 6.4 0 6.4T-51 1Z" fill={url('dome')} />
                <path d="M-38 -10C-37 -28 -28 -40 -15 -45" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
                <path d="M-49.6 -11Q-28 -5.6 0 -5.6T49.6 -11" fill="none" stroke="#5e5c59" strokeWidth="0.6" opacity="0.7" />
                <path d="M-49.9 -9.6Q-28 -4.2 0 -4.2T49.9 -9.6" fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.8" />
                <path d="M-53 0Q-30 5.6 0 5.6T53 0V3Q30 9 0 9T-53 3Z" fill={url('rim')} stroke="#5e5c59" strokeWidth="0.6" />
                <path d="M-7 -53Q-4 -55 -3.4 -58H3.4Q4 -55 7 -53Z" fill={url('silver')} stroke="#5e5c59" strokeWidth="0.5" />
                <circle cy="-61.5" r="5" fill={url('silver')} stroke="#5e5c59" strokeWidth="0.6" />
                <circle cx="-1.6" cy="-63.4" r="1.2" fill="#fff" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      {children}
    </div>
  );
}

const STEAMING = new Set<DishId>(['soup', 'croque', 'steak', 'tatin']);

const DISH_SHADOW: Record<DishId, [rx: number, ry: number, cy: number]> = {
  soup: [22, 3.2, 2.2],
  croque: [34, 3.4, 1.4],
  steak: [40, 3.6, 2.4],
  brulee: [30, 3.2, 1.8],
  tatin: [38, 3.4, 2],
  mousse: [17, 2.6, 1.4]
};

/** Each one sits on the plate, at 0, grounded by a soft contact shadow on the porcelain. */
function DishArt({dish, shadow}: {dish: DishId; shadow: string}) {
  let [rx, ry, cy] = DISH_SHADOW[dish];
  let ground = <ellipse cy={cy} rx={rx} ry={ry} fill="#6e6558" opacity="0.34" filter={shadow} />;
  switch (dish) {
    case 'soup':
      return (
        <>
          {ground}
          <path d="M-31 -20Q-38 -21 -38 -16.5T-28 -12M31 -20Q38 -21 38 -16.5T28 -12" fill="none" stroke="#6d3a1c" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M-32 -26C-32 -6 -23 2 -13 2.4H13C23 2 32 -6 32 -26Z" fill="#8a4a24" stroke="#5a2d13" strokeWidth="0.7" />
          <path d="M-31.4 -20C-30 -8 -24 -1 -14 1H-5C-18 -3 -24 -12 -25 -22Z" fill="#c07a45" opacity="0.7" />
          <path d="M-32 -26V-21Q0 -13 32 -21V-26Z" fill="#f0e2c5" stroke="#b99f73" strokeWidth="0.4" />
          <ellipse cy="-27" rx="32" ry="6" fill="#fbf1da" stroke="#b99f73" strokeWidth="0.5" />
          <path d="M-29 -27.5Q-26 -34 -15 -33Q-6 -38 4 -34Q17 -37 22 -32Q30 -31 29 -26.6Q24 -22.6 14 -22.6Q13 -15 9.6 -15.4T7 -22Q-6 -20.6 -14 -22.4Q-16 -17.4 -18.6 -18T-21 -23.2Q-28 -24.4 -29 -27.5Z" fill="#eeb346" stroke="#b9772a" strokeWidth="0.5" />
          <path d="M-21 -29Q-15 -32 -9 -29.6Q-14 -26.4 -21 -29ZM0 -31Q8 -34 13 -30Q7 -27.4 0 -31ZM15 -27.6Q20 -30 25 -27.6Q20 -25 15 -27.6Z" fill="#b46224" opacity="0.75" />
          <path d="M-5 -28l2.4 -1.2M-2 -25.4l2 1M9 -26l2 -1M-13 -26l1.8 0.8" stroke="#4d8038" strokeWidth="1.3" strokeLinecap="round" />
        </>
      );
    case 'croque':
      return (
        <>
          {ground}
          <path d="M-33 -12Q-35 -1 -31 1H31Q35 -1 33 -12Z" fill="#cb8437" stroke="#7d4517" strokeWidth="0.7" />
          <path d="M-31 -9H31V-3Q0 0 -31 -3Z" fill="#f4d793" />
          <path d="M-35 -13Q-24 -9 -14 -12T8 -11T35 -13V-17H-35Z" fill="#e98f8c" stroke="#b95b5b" strokeWidth="0.5" />
          <path d="M-35 -17H35Q36 -12 32 -12.6T28 -16Q24 -15 22 -10Q19 -7 17.6 -11T13 -16H-10Q-13 -14.6 -14.4 -10T-19 -9.6T-22 -16H-35Z" fill="#f9cf57" />
          <path d="M-33 -30Q-36 -17 -32 -16H32Q36 -17 33 -30Z" fill="#cb8437" stroke="#7d4517" strokeWidth="0.7" />
          <path d="M-31 -26H31V-20Q0 -17 -31 -20Z" fill="#f4d793" />
          <path d="M-36 -29Q-33 -38 0 -38T36 -29Q37 -23 32.6 -23.6T28 -28Q22 -28 20.6 -22.6T15 -22.4T11 -27.4H-9Q-12 -26.6 -13 -20.6T-19 -20.4T-22 -27.6Q-28 -28 -29.4 -24.6T-36 -29Z" fill="#f7c650" stroke="#c88a2a" strokeWidth="0.5" />
          <path d="M-22 -33Q-14 -36.4 -7 -33.4Q-13 -29.6 -22 -33ZM2 -34Q11 -37 18 -33Q10 -29.6 2 -34ZM21 -31.4Q26 -33.4 30 -30.6Q25 -28.4 21 -31.4Z" fill="#b9651f" opacity="0.75" />
          <path d="M-27 -32.5Q-16 -36.4 -2 -36.6" fill="none" stroke="#fff2b8" strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
    case 'steak':
      return (
        <>
          {ground}
          <g stroke="#b9772a" strokeWidth="0.5">
            {FRIES.map(([x, y, angle, length], index) => (
              <rect key={index} x="-2.1" y={-length} width="4.2" height={length} rx="0.7" transform={`translate(${x} ${y}) rotate(${angle})`} fill={['#f6cd62', '#eebb48', '#fbdb82'][index % 3]} />
            ))}
          </g>
          <path d="M-43 -5C-45 -15 -33 -20 -21 -18C-10 -22 6 -18 7 -9C8 -1 -4 2.6 -19 2C-31 3 -42 2 -43 -5Z" fill="#4b2314" />
          <path d="M-43 -8C-45 -18 -33 -23 -21 -21C-10 -25 6 -21 7 -12C8 -4 -4 -0.4 -19 -1C-31 0 -42 -1 -43 -8Z" fill="#7d4023" stroke="#3b1a0d" strokeWidth="0.6" />
          <path d="M-36 -5L-27 -20M-26 -2.4L-15 -21M-14 -2.4L-3 -21.4M-3 -4L5 -17" stroke="#3b1a0d" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          <path d="M-39 -11Q-37 -18 -28 -19" fill="none" stroke="#c98053" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M-23 -16.4L-13 -17.6L-11.4 -12L-21.6 -10.6Z" fill="#fff0a8" stroke="#d6b65a" strokeWidth="0.4" />
          <path d="M-20 -14.6l1.8 -0.6M-16.6 -13l1.4 -1.4M-15 -15.6l1 0.4" stroke="#4d8038" strokeWidth="1" strokeLinecap="round" />
        </>
      );
    case 'brulee':
      return (
        <>
          {ground}
          <path d="M-36 -17L-31 -1Q-30 2 -26 2H26Q30 2 31 -1L36 -17Z" fill="#fbf8f1" stroke="#b9b1a1" strokeWidth="0.6" />
          {Array.from({length: 11}, (_, index) => (
            <path key={index} d={`M${-30 + index * 6} -11L${-26 + index * 5.2} 1`} stroke="#d3ccbd" strokeWidth="1" />
          ))}
          <ellipse cy="-17.6" rx="36" ry="7" fill="#fffdf8" stroke="#b9b1a1" strokeWidth="0.6" />
          <ellipse cy="-17.4" rx="32.4" ry="5.7" fill="#d98b28" />
          <path d="M-31 -18Q-24 -23 -8 -22.6Q-14 -18 -26 -15.4ZM4 -22.6Q20 -23 29 -19Q20 -16 8 -18ZM-10 -13Q0 -17 14 -13Q2 -10.6 -10 -13Z" fill="#a4530f" opacity="0.8" />
          <path d="M-20 -20.6Q-10 -22.4 0 -22" fill="none" stroke="#ffe09a" strokeWidth="1.1" strokeLinecap="round" />
          {[[9, -22, '#d02c4c'], [16.6, -20.4, '#b51f40'], [13, -25.6, '#e24460']].map(([x, y, color]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="4.3" fill={String(color)} stroke="#861331" strokeWidth="0.4" />
              <path d="M-2 -1h.1M0.6 -2.2h.1M2 0.4h.1M-0.6 1.4h.1M-2.4 1.8h.1" stroke="#ff9db0" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          ))}
          <path d="M8 -28C3 -29 1 -33 2 -36C7 -36 9.6 -33 8 -28Z" fill="#579146" stroke="#35652c" strokeWidth="0.4" />
        </>
      );
    case 'tatin':
      return (
        <>
          {ground}
          <path d="M-42 -9Q-43 1 -36 2H36Q43 1 42 -9Z" fill="#d39a4c" stroke="#8a5620" strokeWidth="0.6" />
          <path d="M-41 -5Q0 1 41 -5M-39 -1.4Q0 4 39 -1.4" fill="none" stroke="#a86d2c" strokeWidth="0.8" />
          <path d="M-42 -11Q-42 -6 -36 -6.4Q-32 -2 -29 -5.6Q-10 -2 2 -4Q6 1 9.4 -4.4Q26 -4.6 35 -6.4Q42 -7 42 -11Z" fill="#8a3f10" />
          <ellipse cy="-13" rx="42" ry="8.6" fill="#a8531a" stroke="#74330c" strokeWidth="0.5" />
          {[[-28, -13.4], [-14.6, -17.4], [2, -18.6], [18, -17.2], [30, -13], [-19, -9.6], [-1, -10], [16, -9.4]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M-9.6 1.6Q-8 -5.4 0 -5.6T9.6 1.6Q0 6 -9.6 1.6Z" fill="#dd8a2b" stroke="#96490f" strokeWidth="0.5" />
              <path d="M-6 -1Q-3.4 -4 1 -4" fill="none" stroke="#ffd58c" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          ))}
          <path d="M-11 -20Q-13 -26 -6 -27.6Q0 -33 6 -27.4Q13 -26 10.4 -20Q0 -15.6 -11 -20Z" fill="#fffaf0" stroke="#dccfb4" strokeWidth="0.5" />
        </>
      );
    case 'mousse':
      return (
        <>
          {ground}
          <ellipse cy="0.6" rx="15" ry="2.8" fill="#dfe9ec" stroke="#93a5ab" strokeWidth="0.6" />
          <path d="M-1.8 0V-13H1.8V0Z" fill="#eef5f7" stroke="#93a5ab" strokeWidth="0.5" />
          <path d="M-25 -35C-24 -19 -13 -12 0 -12S24 -19 25 -35Z" fill="#4a2413" stroke="#93a5ab" strokeWidth="0.8" />
          <path d="M-21 -31C-19 -21 -13 -16.4 -7 -15" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <ellipse cy="-35" rx="25" ry="4.4" fill="#6d3a20" stroke="#c3d2d7" strokeWidth="0.8" />
          <path d="M-15 -35.4Q-17 -41 -9 -42Q-7 -48 0 -49.6Q6 -47 6.4 -42Q16 -42 14.4 -35.4Q0 -31.4 -15 -35.4Z" fill="#fffaf0" stroke="#dccfb4" strokeWidth="0.5" />
          <path d="M-9.6 -40.6Q0 -38 9 -41M-5 -45Q0 -43.4 5 -45.4" fill="none" stroke="#dccfb4" strokeWidth="0.8" strokeLinecap="round" />
          <path d="M3 -43L13 -51L15.4 -48.4L6 -40.4Z" fill="#5a2c16" stroke="#36180a" strokeWidth="0.4" />
          <path d="M-8 -38l2 0.8M-1 -36.6l2.4 -0.6M7 -38.4l2 1" stroke="#5a2c16" strokeWidth="1.2" strokeLinecap="round" />
        </>
      );
  }
}

const FRIES = [
  [13, -1, -8, 38], [20, 0, 4, 42], [27, 0, 12, 39], [34, -1, 22, 34], [8, 0, 16, 33], [16, 1, 24, 34],
  [24, 2, -9, 35], [31, 1, 6, 32], [11, 2, 3, 27], [19, 3, -16, 27], [27, 3, 17, 28], [36, 1, 33, 26]
] as const;

/** The table in the gallery, before anyone's ordered. The cloche lifts a little when you come near. */
export function BistroPreview({isActive}: {isActive: boolean}) {
  return <BistroArt isPeeking={isActive} />;
}
