export const BODY =
  'M-22 5C-21-9-10-18 3-16C7-15.5 9-18 12-22.5C13.5-24.5 16-24 17.5-21.5C22-17 27-12 29.5-7C30.5-5 30-3.5 28-3C22-1.5 17-1 13 1.5C9 7 1 11-8 11C-15 11-20 9.5-22 5Z';
const LEGS = 'M-12 8L-16 13.5L-11.5 18M8 4L12 10.5L7.5 17';
export const FAR_LEGS = 'M-4 9L-1.5 13.5L-4.5 17.5M15 1L20 8L16.5 16.5';

/** Curls up as it gets thinner. */
const TAIL = (() => {
  let [left, right]: [string[], string[]] = [[], []];
  for (let i = 0; i <= 60; i++) {
    let t = i / 60;
    let angle = -1.15 - t * Math.PI * 3.3;
    let r = 11.5 * (1 - t) ** 0.85 + 1.2;
    let half = 3.6 * (1 - t) ** 0.8 + 0.9;
    let at = (r: number) => `${(-25 + r * Math.cos(angle)).toFixed(2)} ${(15 + r * Math.sin(angle)).toFixed(2)}`;
    left.push(at(r + half));
    right.unshift(at(r - half));
  }
  return `M${[...left, ...right].join('L')}Z`;
})();

export const STRIPES =
  'M-15-20C-17-6-15 6-11 14L-7 14C-11 4-12-8-9-20ZM-5-20C-7-6-5 6-1 14L3 14C-1 4-2-8 1-20ZM5-20C3-8 5 2 8 9L11.5 6C8-1 7-8 9.5-20Z';

/** The whole animal, in one color. */
export function ChameleonSilhouette({color}: {color: string}) {
  return (
    <g fill={color} stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={BODY} strokeWidth="0.5" />
      <path d={TAIL} strokeWidth="0.3" />
      <path d={LEGS} fill="none" strokeWidth="4.6" />
      <path d={FAR_LEGS} fill="none" strokeWidth="4" />
      <ellipse cx="-11" cy="19.6" rx="3.4" ry="4.2" stroke="none" />
      <ellipse cx="7.5" cy="18.8" rx="3.4" ry="4.2" stroke="none" />
      <ellipse cx="-4.5" cy="19" rx="2.6" ry="3.4" stroke="none" />
      <ellipse cx="16.5" cy="18" rx="2.6" ry="3.4" stroke="none" />
    </g>
  );
}
