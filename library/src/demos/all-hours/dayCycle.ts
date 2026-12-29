/** Everything here is measured in hours since midnight. */
type Span = readonly [from: number, to: number];

/** Whether it's a time in one of these. They can run past midnight. */
export const isIn = (hour: number, spans: readonly Span[]) => spans.some(([from, to]) => (hour >= from && hour < to) || hour + 24 < to);

const SUN: Span = [6, 19.5];
const MOON: Span = [18.5, 31];
/** How far across the sky the sun and moon go in an hour. Both go at the same speed. */
export const HOUR_WIDTH = 1 / 15;
export const LAMPS: Span[] = [[19, 30.3]];
export const BAKERY: Span = [6, 15];
export const BAR: Span[] = [[17, 26]];

/** Where the sun or the moon is: across from 0 to 1, and up from 0 to 1. Null once it's down. */
function rise([from, to]: Span, hour: number) {
  let since = hour < from ? hour + 24 - from : hour - from;
  if (since > to - from) return null;
  let middle = since - (to - from) / 2;
  return {x: 0.5 + middle * HOUR_WIDTH, y: Math.cos((middle / (to - from)) * Math.PI)};
}
export const sunAt = (hour: number) => rise(SUN, hour);
export const moonAt = (hour: number) => rise(MOON, hour);

const SKY: [number, string][] = [
  [0, '#33205c'], [4.4, '#33205c'], [5.4, '#743f80'], [6.3, '#ff9270'], [7.1, '#ffd394'], [7.8, '#fbe4d6'], [8.8, '#93d6ff'], [12, '#6fc6ff'],
  [16.4, '#93d6ff'], [17.3, '#fbe3c6'], [18.2, '#ffc970'], [19.2, '#ff8263'], [20.1, '#a94a85'], [21.2, '#4f2b72'], [22.4, '#33205c'], [24, '#33205c']
];
const ZENITH: [number, string][] = [
  [0, '#221445'], [4.4, '#221445'], [5.4, '#4c2b6b'], [6.3, '#e88a96'], [7.1, '#a8bce0'], [7.8, '#9ec9f2'], [8.8, '#5eb2f5'], [12, '#4ea8f0'],
  [16.4, '#5eb2f5'], [17.3, '#a4c5eb'], [18.2, '#cfa0ba'], [19.2, '#dc7b90'], [20.1, '#68347c'], [21.2, '#341c54'], [22.4, '#221445'], [24, '#221445']
];
function sample(stops: [number, string][], hour: number) {
  let i = stops.findIndex(([at]) => at > hour);
  let [[from, a], [to, b]] = [stops[i - 1], stops[i]];
  return mix(a, b, (hour - from) / (to - from));
}
/** The color of the sky, and of the page. */
export const skyAt = (hour: number) => sample(SKY, hour);
/** The deeper color high overhead, for a subtle vertical gradient across the sky. */
export const zenithAt = (hour: number) => sample(ZENITH, hour);
/** Whether the sky needs something light drawn on it. */
export const isDarkAt = (hour: number) => hour < 5.8 || hour > 19.8;

const ramp = (from: number, to: number, at: number) => Math.max(0, Math.min(1, (at - from) / (to - from)));
/** How light it is outside, from 0 to 1. */
export const daylightAt = (hour: number) => ramp(5, 7.5, hour) * (1 - ramp(18, 21, hour));

/** Loaves in the bakery's window: baked from five, and gone by three. */
export function loavesAt(hour: number) {
  let [opens, closes] = BAKERY;
  if (hour < opens) return Math.ceil(12 * ramp(4.95, opens, hour));
  return Math.ceil(12 * (1 - ramp(opens, closes, hour)));
}

/** What's going on, from each time until the next. */
const NEWS: [number, string][] = [
  [0, 'The bar is still going'],
  [1.25, 'A baby wakes up'],
  [2, 'The bar shuts'],
  [2.5, 'Nobody’s up but the night owl and the cat'],
  [3.5, 'The baker’s alarm goes off'],
  [4, 'The baker starts work'],
  [5, 'The first bread is out of the oven'],
  [6, 'The bakery opens'],
  [6.5, 'The cat is home'],
  [7.5, 'Off to work'],
  [8.1, 'Off to school'],
  [8.75, 'The street goes quiet'],
  [10, 'The bookshop opens'],
  [12, 'A line for lunch'],
  [13, 'Not much bread left'],
  [15, 'The bakery has sold out'],
  [15.25, 'School’s out'],
  [16, 'The street goes quiet again'],
  [17, 'The bar opens'],
  [17.7, 'Home from work'],
  [18.5, 'The moon comes up'],
  [19, 'The streetlights come on'],
  [20, 'Dinner’s ready'],
  [21, 'The cat goes out'],
  [22, 'One by one, the lights go out']
];
export const newsAt = (hour: number) => NEWS.findLast(([at]) => at <= hour + 1e-6)![1];

const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
/** A color between two others. */
export function mix(from: string, to: string, share: number) {
  let b = channels(to);
  return `#${channels(from).map((a, i) => Math.round(a + (b[i] - a) * share).toString(16).padStart(2, '0')).join('')}`;
}
