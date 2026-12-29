import {useEffect, useId, useRef, useState} from 'react';
import {prefersReducedMotion} from '../../shared/prefersReducedMotion';
import {FAR_LEGS, ChameleonSilhouette, STRIPES} from './ChameleonSilhouette';
import {colorAt} from './useHueWheel';

const BANDS = 14;
/** The difference between two hues, the short way around. */
const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

interface ChameleonProps {
  /** What to blend in with. */
  hue: number;
  looksAt: {x: number; y: number};
}

/** Changes color from its nose to its tail, each part following the one before it. */
export function Chameleon({hue, looksAt}: ChameleonProps) {
  let ref = useRef<SVGGElement>(null);
  let id = useId();
  // Not matching to begin with, so there's something to see it do.
  let [skin] = useState(() => new Float64Array(BANDS).fill(335));
  let [initialFill] = useState(() => colorAt(335));

  useEffect(() => {
    let last = 0;
    let frame = 0;
    let step = (now: number) => {
      let dt = Math.min(last ? (now - last) / 1000 : 0, 1 / 20);
      last = now;
      let furthest = 0;
      for (let i = 0; i < BANDS; i++) {
        let by = turn(skin[i], i ? skin[i - 1] : hue);
        skin.set([skin[i] + (prefersReducedMotion() ? by : by * (1 - Math.exp(-dt * (i ? 16 : 7))))], i);
        furthest = Math.max(furthest, Math.abs(turn(skin[i], hue)));
      }
      ref.current!.querySelectorAll('.band').forEach((band, i) => band.setAttribute('fill', colorAt(skin[BANDS - 1 - i])));
      ref.current!.dataset.hidden = String(furthest < 25);
      frame = furthest > 0.2 ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [hue, skin]);

  // From its eye.
  let [dx, dy] = [looksAt.x - 19, looksAt.y + 12];
  let far = Math.hypot(dx, dy);
  return (
    <g ref={ref} className="chameleon" data-hidden="false" transform="translate(2.5 0) scale(0.88)">
      <path className="branch" d="M-400 24C-200 14-90 26-40 21S60 16 100 21S260 14 400 22" />
      <mask id={id}>
        <ChameleonSilhouette color="#fff" />
      </mask>
      <g mask={`url(#${id})`}>
        {Array.from({length: BANDS}, (_, i) => (
          <circle key={i} className="band" cx="28" cy="-6" r={(BANDS - i) * 5.2} fill={initialFill} />
        ))}
        {/* What still shows when it matches: the far legs, some stripes and its brow. */}
        <g className="marks">
          <path d={FAR_LEGS} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
          <path d={STRIPES} />
        </g>
      </g>
      <circle className="marks" cx="19" cy="-12" r="5.6" />
      <circle cx="19" cy="-12" r="3.9" fill="var(--cream)" />
      <circle className="pupil" cx={19 + (dx / far) * 1.6} cy={-12 + (dy / far) * 1.6} r="2" />
      <path className="smile" d="M28.5-5.5C24-3.5 18-3.5 14-6.5" />
      <path className="frown" d="M28.5-4.5C24-6.5 18-6 14.5-3.5" />
    </g>
  );
}
