import {getLocalTimeZone, type CalendarDate} from '@internationalized/date';

const DAY = 86_400_000;
/** From one new moon to the next, in days, on average. */
export const LUNATION = 29.530588;

/**
 * How far around the moon is at a moment: 0 is new, 90 is first quarter, 180 is full and 270 is
 * last quarter. From Jean Meeus, Astronomical Algorithms, chapter 48, which is good to a fraction
 * of a degree.
 */
export function phaseAt(time: number) {
  let t = (time / DAY + 2440587.5 - 2451545) / 36525; // centuries since 2000
  let sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
  let moon = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t;
  let sunAnomaly = 357.5291092 + 35999.0502909 * t;
  let moonAnomaly = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t;
  let phase =
    moon +
    6.289 * sin(moonAnomaly) -
    2.1 * sin(sunAnomaly) +
    1.274 * sin(2 * moon - moonAnomaly) +
    0.658 * sin(2 * moon) +
    0.214 * sin(2 * moonAnomaly) +
    0.11 * sin(moon);
  return ((phase % 360) + 360) % 360;
}

/** The share of the moon's face that's lit. */
export const litAt = (phase: number) => (1 - Math.cos((phase * Math.PI) / 180)) / 2;

/** Nine in the evening, when you'd look up. */
export const eveningOf = (date: CalendarDate) => date.toDate(getLocalTimeZone()).getTime() + 21 * 3_600_000;

/** A new, half or full moon lasts a moment, so it belongs to the one day that has it. The rest is in between. */
export function phaseName(date: CalendarDate) {
  let zone = getLocalTimeZone();
  let from = phaseAt(date.toDate(zone).getTime());
  let to = phaseAt(date.add({days: 1}).toDate(zone).getTime());
  let quarter = Math.floor(from / 90);
  if (Math.floor(to / 90) !== quarter) return ['First quarter', 'Full moon', 'Last quarter', 'New moon'][quarter];
  return ['Waxing crescent', 'Waxing gibbous', 'Waning gibbous', 'Waning crescent'][quarter];
}

const FULL_MOONS = [
  'Wolf moon',
  'Snow moon',
  'Worm moon',
  'Pink moon',
  'Flower moon',
  'Strawberry moon',
  'Buck moon',
  'Sturgeon moon',
  'Harvest moon',
  'Hunter’s moon',
  'Beaver moon',
  'Cold moon'
];

/** The traditional name for this month's full moon, when it falls on `date`. */
export const fullMoonName = (date: CalendarDate) => (phaseName(date) === 'Full moon' ? FULL_MOONS[date.month - 1] : null);

/** The lit part of a moon with a radius of 1: its bright edge, and back along the line of shadow. */
export function litPath(phase: number) {
  let isWaxing = phase < 180;
  let width = Math.abs(Math.cos((phase * Math.PI) / 180)).toFixed(4);
  let isGibbous = phase > 90 && phase < 270;
  return `M0-1A1 1 0 0 ${isWaxing ? 1 : 0} 0 1A${width} 1 0 0 ${isWaxing === isGibbous ? 1 : 0} 0-1`;
}
