import data from './handles.json' with {type: 'json'};

// Measured from the font ahead of time. All in font units, 2048 to the em.
interface Handles {
  left: number[];
  side: number[];
  stem: number[];
  top: number[];
  sideY: number;
  stemY: number;
  topY: number;
  low: number;
  high: number;
  wide: number;
}
const handles: Record<string, Handles | undefined> = data;

export const width = {minValue: 25, maxValue: 151};
export const weight = {minValue: 100, maxValue: 1000};
export const slant = {minValue: 0, maxValue: 10};

interface Shape {
  width: number;
  weight: number;
  slant: number;
}

export const isLetter = (char: string) => handles[char] != null;

// How much a letter leans per degree, from the font's own slant axis.
const LEAN = 0.01763;
// Where the letter sits in the 100 × 100 frame: its middle and its largest size.
const MIDDLE = 45;
const [MAX_WIDTH, MAX_HEIGHT] = [83, 68];
// Some shapes hardly have an edge to pull. An l doesn't get wider.
const MIN_TRAVEL = 8;

/** Reads a 3 × 3 table of weights by widths, in straight lines between its corners like the font. */
function at(table: number[], {width, weight}: Shape) {
  let x = width < 100 ? (width - 25) / 75 : 1 + (width - 100) / 51;
  let y = weight < 400 ? (weight - 100) / 300 : 1 + (weight - 400) / 600;
  let [i, j] = [Math.min(1, Math.floor(x)), Math.min(1, Math.floor(y))];
  let row = (r: number) => table[r * 3 + i] + (table[r * 3 + i + 1] - table[r * 3 + i]) * (x - i);
  return row(j) + (row(j + 1) - row(j)) * (y - j);
}

/** Where the letter and its handles go for a shape, in hundredths of the frame. */
export function fitLetter(char: string, shape: Shape, anchor: number | null = null) {
  let h = handles[char]!;
  let scale = Math.min(MAX_WIDTH / h.wide, MAX_HEIGHT / (h.high - h.low));
  let baseline = MIDDLE + ((h.high + h.low) / 2) * scale;
  let edge = (name: 'side' | 'stem' | 'top', s = shape) => at(h[name], s) - at(h.left, s);
  let span = edge('side') * scale;
  // Center the letter at rest; keep its left edge steady while dragging, yielding only at the right margin.
  let left = anchor == null ? Math.max(6, 50 - span / 2) : Math.min(anchor, Math.max(6, 95 - span));
  let point = (name: 'side' | 'stem' | 'top', y: number) => ({
    x: left + (edge(name) + y * LEAN * shape.slant) * scale,
    y: baseline - y * scale
  });
  let travel = (distance: number) => Math.max(MIN_TRAVEL, distance * scale);
  return {
    size: 2048 * scale,
    baseline,
    left,
    // The slant axis tilts about mid-height. Shifting the letter back pins its foot instead.
    x: left + (728 * LEAN * shape.slant - at(h.left, shape)) * scale,
    right: left + span,
    side: point('side', h.sideY),
    stem: point('stem', h.stemY),
    top: point('top', h.topY),
    /** How far each edge really moves between its slider's ends, given the other two sliders. */
    travel: {
      side: travel(edge('side', {...shape, width: width.maxValue}) - edge('side', {...shape, width: width.minValue})),
      stem: travel(edge('stem', {...shape, weight: weight.maxValue}) - edge('stem', {...shape, weight: weight.minValue})),
      top: travel(h.topY * LEAN * slant.maxValue)
    }
  };
}
