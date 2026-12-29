/** Where someone is at a time: [hour, x]. They walk from each place to the next, and stand still if it's the same one. */
type Path = [hour: number, x: number][];

/** Null before they come out, and once they've gone in or away. */
function placeAt(path: Path, hour: number) {
  let i = path.findIndex(([at]) => at > hour);
  if (i < 1) return null;
  let [[from, a], [to, b]] = [path[i - 1], path[i]];
  return {x: a + ((b - a) * (hour - from)) / (to - from), goes: Math.sign(b - a)};
}

/** Doors, by what's behind them. */
const [HOME, BAKERY, BAR, BOOKS] = [658, 962, 1129, 544];

interface Person {
  path: Path;
  coat: string;
  legs?: string;
  size?: number;
  hat?: string;
  bag?: string;
  hasDog?: boolean;
}

const PEOPLE: Person[] = [
  // Home from the bar.
  {path: [[1.4, BAR], [1.9, -40]], coat: '#4f9f95'},
  {path: [[1.98, BAR], [2.1, 1040], [2.2, 1070], [2.45, 732]], coat: '#e2725b', hat: '#f2c14e'},
  // A run before anyone's up.
  {path: [[5.6, 1640], [6, -40]], coat: '#ff4b1f', legs: '#f0c39a'},
  // Bread for breakfast.
  {path: [[5.9, 1250], [6.02, BAKERY], [6.15, BAKERY], [6.5, 1640]], coat: '#5f7fc0', bag: '#c98a4b'},
  {path: [[7, 700], [7.2, 930], [7.35, 930], [7.7, HOME]], coat: '#f2c14e', bag: '#c98a4b'},
  // Off to work, and home again.
  {path: [[7.5, HOME], [8, 1640]], coat: '#33415f', bag: '#7a3b2e'},
  {path: [[7.6, 85], [8.15, 1640]], coat: '#c4563f', bag: '#33415f'},
  {path: [[7.7, 1640], [8.3, -40]], coat: '#8a5a9e', hat: '#33415f'},
  {path: [[17.6, 1640], [18.1, HOME]], coat: '#33415f', bag: '#7a3b2e'},
  {path: [[17.7, 1640], [18.3, 85]], coat: '#c4563f', bag: '#33415f'},
  // School, in a line.
  ...[0, 1, 2].flatMap(i => {
    let child = {coat: ['#ffc800', '#ff9ccf', '#4f9f95'][i], size: 0.66 - i * 0.05, bag: '#c4563f'};
    return [
      {...child, path: [[8.1, 360 - i * 34], [8.7, 1640 - i * 34]] as Path},
      {...child, path: [[15.25, 1640 + i * 34], [15.9, 340 + i * 34]] as Path}
    ];
  }),
  // To the bookshop, and to lunch.
  {path: [[10.1, -40], [10.5, BOOKS]], coat: '#8a5a9e', hat: '#c4563f'},
  {path: [[11, BOOKS], [11.4, 1640]], coat: '#8a5a9e', hat: '#c4563f', bag: '#ffc800'},
  {path: [[11.6, -40], [11.85, 910], [12.5, 910], [12.6, BAKERY], [12.7, BAKERY], [13.1, -40]], coat: '#4f9f95'},
  {path: [[11.6, 1640], [11.9, 876], [12.5, 876], [12.62, 910], [12.8, BAKERY], [13.2, 1640]], coat: '#ff4b1f', hat: '#33415f'},
  {path: [[11.65, -40], [11.97, 842], [12.5, 842], [12.9, BAKERY], [13.3, -40]], coat: '#f2c14e'},
  // Around the block with the dog.
  {path: [[9, 1355], [9.7, -80]], coat: '#5f7fc0', hasDog: true},
  {path: [[20.2, 1355], [21, -80]], coat: '#5f7fc0', hasDog: true},
  // Out for the evening.
  {path: [[16.9, -40], [17.3, BAR]], coat: '#4f9f95'},
  {path: [[18.6, 235], [19, BAR]], coat: '#e2725b', hat: '#f2c14e'},
  {path: [[19.2, 1640], [19.6, 1230], [20.3, 700], [21.4, -40]], coat: '#ff9ccf'},
  {path: [[19.2, 1668], [19.6, 1258], [20.3, 728], [21.4, -12]], coat: '#33415f', hat: '#33415f'}
];

/** Out all night. The rest of the day it's in the window at home. */
const CAT: Path = [[21, HOME], [21.3, 760], [22.6, 760], [23, 1090], [24, 1090]];
const CAT_LATER: Path = [[0, 1090], [1.2, 1090], [1.6, 870], [6.05, 870], [6.4, HOME]];

/** On the hour, from six until midnight. */
const busAt = (hour: number) => (hour >= 6 && hour % 1 < 0.3 ? 1840 - ((hour % 1) / 0.3) * 2080 : null);

export function People({hour, paint}: {hour: number; paint: (color: string) => string}) {
  let cat = placeAt(CAT, hour) ?? placeAt(CAT_LATER, hour);
  let bus = busAt(hour);
  return (
    <>
      {PEOPLE.map((person, i) => {
        let place = placeAt(person.path, hour);
        return place && <Walker key={i} {...person} {...place} paint={paint} />;
      })}
      {cat && <Cat {...cat} />}
      {bus !== null && <Bus x={bus} isLit={paint('#ffffff') !== '#ffffff'} paint={paint} />}
    </>
  );
}

type WalkerProps = Omit<Person, 'path'> & {x: number; goes: number; paint: (color: string) => string};

/** Made of a coat, a head and two legs, which swing by how far they've gone. */
function Walker({x, goes, coat, legs = '#3a2f4a', size = 1, hat, bag, hasDog, paint}: WalkerProps) {
  let swing = goes ? Math.sin(x / (9 * size)) * 22 : 4;
  let skin = paint('#e8b48c');
  return (
    <g transform={`translate(${x.toFixed(1)} 392) scale(${size * (goes < 0 ? -1 : 1)} ${size})`}>
      {[swing, -swing].map((angle, i) => (
        <path key={i} d="M0-26V-1h5" transform={`rotate(${angle} 0 -26)`} fill="none" stroke={paint(legs)} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
      <path d="M-9-24l2-24a7 7 0 0 1 14 0l3 24z" fill={paint(coat)} />
      {bag && <path d="M4-34h11v12H4z" fill={paint(bag)} />}
      <circle cx="1" cy="-62" r="7.5" fill={skin} />
      {hat ? <path d="M-9-64h20v3H-9zM-6-73H8v10H-6z" fill={paint(hat)} /> : <path d="M-7-60a8 8 0 0 1 14-7c-4 1-8 2-9 9z" fill={paint('#4a2f2a')} />}
      {hasDog && (
        <g transform="translate(40 0)">
          <path d="M-32-32L-6-16" stroke={paint('#3a2f4a')} strokeWidth="1.5" />
          <path d="M-14-18h20l2-8 5 5 6 2-1 5-6 1-1 13h-4v-8h-14v8h-5v-14l-5-6z" fill={paint('#8a5a34')} />
        </g>
      )}
    </g>
  );
}

function Cat({x, goes}: {x: number; goes: number}) {
  if (!goes)
    return (
      <g transform={`translate(${x} 392)`}>
        <path className="tail" d="M9-3c10 2 14-4 11-12" fill="none" stroke="#150d20" strokeWidth="4" strokeLinecap="round" />
        <path d="M-9 0c-3-10 0-17 5-21l-2-10 6 5h5l6-5-2 10c6 5 7 14 4 21z" fill="#150d20" />
        <path d="M-1-22h2.5M6-22h2.5" stroke="#ffd25e" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    );
  let step = Math.sin(x / 6) * 4;
  return (
    <g transform={`translate(${x.toFixed(1)} 392) scale(${goes} 1)`}>
      <path d={`M-12-10L${-14 + step}-1M-8-10L${-8 - step}-1M8-10L${8 + step}-1M11-10L${13 - step}-1M-14-13c-6-2-9-8-7-14`} fill="none" stroke="#150d20" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M-15-9c-2-8 4-9 10-9H8l3-9 4 4h4l3-3c2 8 0 12-6 13l-3 5z" fill="#150d20" />
      <path d="M17-19h2" stroke="#ffd25e" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function Bus({x, isLit, paint}: {x: number; isLit: boolean; paint: (color: string) => string}) {
  return (
    <g transform={`translate(${x.toFixed(1)} 410)`}>
      <path d="M-118-8V-92a12 12 0 0 1 12-12H108a10 10 0 0 1 10 10V-8z" fill={paint('#ff4b1f')} />
      <path d="M-118-34H118v8H-118z" fill={paint('#fff6e5')} />
      {[-106, -66, -26, 14, 54].map((left, i) => (
        <g key={left} transform={`translate(${left} -92)`}>
          <path d="M0 0h34v36H0z" fill={isLit ? '#ffd25e' : paint('#bfe3f2')} />
          {i !== 1 && i !== 4 && <path d="M10 36c0-9 3-11 5-12a6 6 0 1 1 6 0c3 1 6 3 6 12z" fill={isLit ? '#4a2a4f' : paint('#6b5470')} />}
        </g>
      ))}
      <path d="M94-92h16v84H94z" fill={isLit ? '#ffd25e' : paint('#bfe3f2')} />
      {[-72, 62].map(at => (
        <g key={at} transform={`translate(${at} -8) rotate(${x * 2.5})`}>
          <circle r="16" fill="#1c1426" />
          <path d="M-8 0H8M0-8V8" stroke="#a89a86" strokeWidth="4" />
        </g>
      ))}
    </g>
  );
}
