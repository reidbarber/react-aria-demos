const canvas = document.createElement('canvas').getContext('2d')!;
const PLAIN = '600 SIZEpx "Archivo Variable"';
const BLACK = '400 SIZEpx "Archivo Black"';

/** Measured at its real size, because this font gets relatively wider as it gets smaller. */
function measure(text: string, font: string, size: number) {
  canvas.font = font.replace('SIZE', String(size));
  return canvas.measureText(text).width;
}

/** Both fonts have to be here before anything can be measured with them. */
export function loadFonts() {
  return Promise.all([PLAIN, BLACK].map(font => document.fonts.load(font.replace('SIZE', '20'))));
}

export interface Word {
  id: string;
  /** For a choice, all the words it could be. */
  text: string | string[];
  /** Follows the word before it without a space, like a full stop. */
  isAttached?: boolean;
}

export interface WordPosition {
  x: number;
  y: number;
  width: number;
  scale: number;
}

/** How much room a choice has on each side of its word, and the height of a line, in ems. */
const PAD = 0.19;
const LINE = 1.16;
const SPACE = 0.24;
const LINE_GAP = 0.1;
/** The closest that anything gets to the side of the page, in pixels. */
const EDGE = 10;

export interface SentenceLayout {
  size: number;
  row: number;
  places: Record<string, WordPosition>;
}

type Line = {index: number; x: number}[];
interface Range {
  from: number;
  to: number;
}
interface WordMetrics {
  widths: number[];
  space: number;
  isAttached: (index: number) => boolean;
}

/**
 * Sets words one after another between two edges, breaking lines where it has to and leaving out the
 * open choice's column. Starts partway along a line if there's one already.
 */
function flow(indexes: number[], {widths, space, isAttached}: WordMetrics, {from, to}: Range, column?: Range, started: Line = []) {
  let lines: Line[] = [started];
  let last = started.at(-1);
  let x = last ? last.x + widths[last.index] : from;
  for (let index of indexes) {
    let line = lines.at(-1)!;
    if (isAttached(index)) {
      line.push({index, x});
      x += widths[index];
      continue;
    }
    // Words that can't be separated need room for both.
    let needed = widths[index] + (isAttached(index + 1) ? widths[index + 1] : 0);
    let fit = (x: number) => {
      if (column && x < column.to && x + needed > column.from - space) x = column.to + space;
      return x + needed <= to ? x : null;
    };
    let place = fit(line.length ? x + space : from);
    if (place == null) {
      if (line.length) lines.push((line = []));
      place = fit(from) ?? from;
    }
    line.push({index, x: place});
    x = place + widths[index];
  }
  return lines;
}

/**
 * Sets the sentence like a line of type: as big as fits, breaking where it has to. An open choice is
 * as wide as its longest word and as tall as the page, and the rest of the sentence moves around it.
 */
export function layoutSentence(words: Word[], chosen: Record<string, number>, open: string | null, width: number, height: number): SentenceLayout {
  let size = Math.round(Math.min(width * 0.1, height * 0.13));
  let margin = Math.max(20, width * 0.07);
  let page = {from: margin, to: width - margin};
  let row = LINE * size;
  let step = row + LINE_GAP * size;
  let widthOf = ({text}: Word, options: string[]) =>
    typeof text === 'string' ? measure(text, PLAIN, size) : Math.max(...options.map(option => measure(option, BLACK, size))) + PAD * 2 * size;
  let metrics: WordMetrics = {
    widths: words.map(word => widthOf(word, [word.text[chosen[word.id]]])),
    space: SPACE * size,
    isAttached: i => !!words[i]?.isAttached
  };
  let all = words.map((_, i) => i);
  let places: SentenceLayout['places'] = {};
  let place = (lines: Line[], top: number, scale = 1) =>
    lines.forEach((line, l) => {
      for (let {index, x} of line) places[words[index].id] = {x, y: top + l * step * scale, width: metrics.widths[index], scale};
    });

  let lines = flow(all, metrics, page);
  let top = (height - lines.length * step + LINE_GAP * size) / 2;
  let opened = words.findIndex(word => word.id === open);
  if (opened < 0) {
    place(lines, top);
    return {size, row, places};
  }

  let own = lines.findIndex(line => line.some(({index}) => index === opened));
  let y = top + own * step;
  let {x} = lines[own].find(({index}) => index === opened)!;
  metrics.widths[opened] = widthOf(words[opened], words[opened].text as string[]);
  // It stays where it is, unless its longest word needs it to move over.
  let shift = Math.min(0, Math.max(EDGE, width - EDGE - metrics.widths[opened]) - x);
  let column = {from: x + shift, to: x + shift + metrics.widths[opened]};

  let line = lines[own].filter(({index}) => index <= opened).map(({index, x}) => ({index, x: x + shift}));
  let above = line[0].index > 0 ? flow(all.slice(0, line[0].index), metrics, page, column) : [];
  place([...above, ...flow(all.slice(opened + 1), metrics, page, column, line)], y - above.length * step);

  let fits = words.every(({id}, i) => {
    let {x, width: w} = places[id];
    return i === opened || (x >= EDGE && x + w <= width - EDGE && (x + w <= column.from || x >= column.to));
  });
  if (fits) return {size, row, places};

  // Too narrow for that, so everything else goes down one side, as big as it can be there.
  let gap = metrics.space / 2;
  let isLeft = column.from > width - column.to;
  let widest = Math.max(...all.filter(i => i !== opened).map(i => metrics.widths[i] + (metrics.isAttached(i + 1) ? metrics.widths[i + 1] : 0)));
  let side = isLeft
    ? {from: Math.max(EDGE, Math.min(margin, column.from - gap - widest)), to: column.from - gap}
    : {from: column.to + gap, to: width - EDGE};
  let scale = Math.min(1, (side.to - side.from) / widest);
  let small = {...metrics, widths: metrics.widths.map(w => w * scale), space: metrics.space * scale};
  let before = flow(all.slice(0, opened), small, side);
  // Still in order: what comes before is above, or to the left.
  let next = isLeft ? 1 : 0;
  place(before, y + (next - before.length) * step * scale, scale);
  place(flow(all.slice(opened + 1), small, side), y + next * step * scale, scale);
  return {size, row, places};
}

/** Keep the open list and the sentence beside it within the page independently. */
export function fitOpenMenu(layout: SentenceLayout, id: string, index: number, count: number, height: number): SentenceLayout {
  let {row, places} = layout;
  let top = places[id].y - index * row;
  let margin = Math.max(0, Math.min(row * 0.3, (height - count * row) / 2));
  let shift = Math.max(margin, Math.min(height - margin - count * row, top)) - top;

  // The surrounding words scale about their vertical centers.
  let rest = Object.values(places).filter(place => place !== places[id]);
  let first = Math.min(...rest.map(p => p.y + row * (1 - p.scale) / 2));
  let last = Math.max(...rest.map(p => p.y + row * (1 + p.scale) / 2));
  let scale = Math.min(1, height / (last - first));
  let start = Math.max(0, Math.min(height - (last - first) * scale, first + shift));
  let adjusted: SentenceLayout['places'] = {};
  for (let [key, place] of Object.entries(places)) {
    adjusted[key] = key === id
      ? {...place, y: place.y + shift}
      : {...place, y: start + (place.y + row / 2 - first) * scale - row / 2, scale: place.scale * scale};
  }
  return {...layout, places: adjusted};
}
