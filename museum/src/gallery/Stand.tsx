import {useSvgIds, VIEW_BOX} from '../shared/drawing';
import {ShadowFilters} from '../shared/ShadowFilters';

/** Measured in the same units as the artifact on it. */
export interface StandDetails {
  /** A plain black block, or the low wooden table a bonsai is shown on. */
  kind: 'block' | 'table';
  width: number;
  height: number;
}

const CENTER = 140;
/** The front edge of the top, a little nearer than the foot of the artifact. */
const FRONT = 212;

/** What an artifact is displayed on, between it and the plinth. */
export function Stand({kind, width, height}: StandDetails) {
  let {id, url} = useSvgIds();
  let left = CENTER - width / 2;
  let right = CENTER + width / 2;
  let bottom = FRONT + height;
  let slab = kind === 'table' ? 0.45 * height : height;

  return (
    <svg className="scene-stand" viewBox={VIEW_BOX} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}top`} x2="0" y2="1">
          <stop className={`stand-${kind}-back`} />
          <stop offset="1" className={`stand-${kind}-top`} />
        </linearGradient>
        <linearGradient id={`${id}front`} x2="0" y2="1">
          <stop className={`stand-${kind}-front`} />
          <stop offset="1" className={`stand-${kind}-foot`} />
        </linearGradient>
        <ShadowFilters id={id} />
      </defs>
      <ellipse cx={CENTER} cy={bottom - 1} rx={width / 2 + 5} ry="6" fill="#141413" opacity="0.28" filter={url('contact')} />
      <rect x={left + 1} y={bottom - 2} width={width - 2} height="3" fill="#141413" opacity="0.45" filter={url('contact-close')} />
      {kind === 'table' && (
        <>
          <rect x={left + 5} y={FRONT + slab} width={width - 10} height={height - slab - 1.5} fill="#1c0f09" />
          {/* Feet that curl outward */}
          {[1, -1].map(side => (
            <path
              key={side}
              transform={`translate(${side === 1 ? left : right} ${FRONT + slab}) scale(${side} 1)`}
              d={`M2 0H22Q15 1 13 ${height - slab}H1Q4 2 2 0Z`}
              className="stand-table-foot-front"
            />
          ))}
        </>
      )}
      <path d={`M${left + 9} ${FRONT - 17}H${right - 9}L${right} ${FRONT}H${left}Z`} fill={url('top')} />
      <rect x={left} y={FRONT} width={width} height={slab} rx="0.6" fill={url('front')} />
      <path d={`M${left + 0.5} ${FRONT + 0.4}H${right - 0.5}`} className={`stand-${kind}-edge`} strokeWidth="0.9" />
    </svg>
  );
}
