export type Point = [x: number, y: number];

/** How much of the corner is turned up at rest, and how much page is left to hold when it's peeled. */
export const EAR = 72;
const STRIP = 56;

/** The crease: a line that meets the bottom of the page at `x`, leaning right by `angle` as it rises. */
export interface Fold {
  x: number;
  angle: number;
}

/**
 * The page is bound on its left, like in a book, so left alone the crease starts across the bottom
 * right corner and straightens up as it moves left.
 */
export const restingAngle = (peel: number) => (Math.PI / 4) * (1 - peel);

export function foldAt(peel: number, width: number, ear = EAR, angle = restingAngle(peel)): Fold {
  let start = width - ear;
  return {x: start + (STRIP - start) * peel, angle};
}

/** The opposite: how far to peel, and at what angle, to put the corner at a point. */
export function peelTo([x, y]: Point, width: number, height: number) {
  let [dx, dy] = [Math.max(1, width - x), Math.max(0, height - y)];
  // Any lower and it would tear off its binding. Any steeper and it would hardly peel at all.
  let angle = Math.min(Math.PI / 3, Math.max(0, Math.atan2(dy, dx)));
  let crease = width - (dx + dy * Math.tan(angle)) / 2;
  return {peel: peelWithCreaseAt(crease, width), angle};
}

export const peelWithCreaseAt = (x: number, width: number) => Math.min(1, Math.max(0, (width - EAR - x) / (width - EAR - STRIP)));

/** How far a point is past the crease, on the peeled side. */
const past = ([x, y]: Point, {x: at, angle}: Fold, height: number) =>
  (x - at) * Math.cos(angle) + (y - height) * Math.sin(angle);

function reflect(point: Point, fold: Fold, height: number): Point {
  let distance = 2 * past(point, fold, height);
  return [point[0] - distance * Math.cos(fold.angle), point[1] - distance * Math.sin(fold.angle)];
}

/** Where the page's bottom right corner has got to. */
export const cornerAt = (fold: Fold, width: number, height: number) => reflect([width, height], fold, height);

/** Cuts the page along the crease: what still lies flat, what it uncovers, and the part folded over. */
export function cut(fold: Fold, width: number, height: number) {
  let page: Point[] = [[0, 0], [width, 0], [width, height], [0, height]];
  let flat: Point[] = [];
  let bare: Point[] = [];
  page.forEach((a, i) => {
    let b = page[(i + 1) % page.length];
    let [da, db] = [past(a, fold, height), past(b, fold, height)];
    (da <= 0 ? flat : bare).push(a);
    if (da <= 0 !== db <= 0) {
      let t = da / (da - db);
      let crossing: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      flat.push(crossing);
      bare.push(crossing);
    }
  });
  return {flat, bare, flap: bare.map(point => reflect(point, fold, height))};
}
