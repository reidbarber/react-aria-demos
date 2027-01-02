import {memo, useLayoutEffect, useRef, useState} from 'react';
import './room.css';

type Point = [x: number, y: number];

const TONES = 6;

/** The same boards every time, without looking laid by a machine. */
function random(seed: number) {
  let value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}

function toPath(points: Point[]) {
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

/**
 * Works out the whole room from the size of the window, so every edge meets at the same corners
 * and runs to the same vanishing point, whatever shape the window is.
 */
function measureRoom(width: number, height: number) {
  let isPortrait = width / height <= 3 / 4;
  // The switch on the wall works out its own place from these, in gallery.css.
  let left = 0.18 * width;
  let right = width - left;
  let center = width / 2;
  /** Where the back wall meets the floor. */
  let floor = height * (isPortrait ? 0.44 : 0.49);
  let slope = (0.38 * (height - floor)) / left;
  let horizon = floor - slope * (center - left);

  /** The foot of a side wall, at a distance across the screen. */
  let foot = (x: number) => floor + slope * (x < center ? left - x : x - right);
  /** A point on a side wall, at a height measured where that wall meets the back one. */
  let onWall = (x: number, up: number): Point => {
    let y = foot(x);
    return [x, y - (up * (y - horizon)) / (floor - horizon)];
  };

  return {width, height, left, right, center, floor, horizon, foot, onWall};
}

type RoomShape = ReturnType<typeof measureRoom>;

/** Oak boards running away to the back wall, grouped by tone to keep the drawing small. */
function layBoards({width, height, center, floor, horizon}: RoomShape) {
  let depth = height - horizon;
  let boardWidth = 0.05 * height;
  let farthest = depth / (floor - horizon);
  // Where a line across the floor in front of you ends up further away.
  let at = (x: number, y: number): Point => [center + ((x - center) * (y - horizon)) / depth, y];
  let count = Math.ceil((width / 2) * farthest / boardWidth) + 1;
  let length = (farthest - 1) / 3;
  let tones = Array.from({length: TONES}, () => '');
  let seams = '';

  for (let board = -count; board < count; board++) {
    let near = center + board * boardWidth;
    let start = 1 - random(board) * length;
    for (let index = 0; start < farthest; index++) {
      let end = start + length * (0.75 + random(board * 7 + index) * 0.5);
      let bottom = horizon + depth / Math.max(start, 0.99);
      let top = horizon + depth / Math.min(end, farthest);
      if (end > 1) {
        let path = toPath([at(near, bottom), at(near + boardWidth, bottom), at(near + boardWidth, top), at(near, top)]);
        tones[Math.floor(random(board * 31 + index * 17) * TONES)] += path;
        seams += path;
      }
      start = end;
    }
  }
  return {tones, seams};
}

/** The gallery itself: painted walls, an oak floor, and a doorway through to the room on either side. */
export const GalleryRoom = memo(function GalleryRoom() {
  let ref = useRef<SVGSVGElement>(null);
  let [size, setSize] = useState({width: 0, height: 0});

  useLayoutEffect(() => {
    let svg = ref.current!;
    let measure = () => setSize({width: svg.clientWidth, height: svg.clientHeight});
    measure();
    let observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg className="room" ref={ref} aria-hidden="true">
      {size.width > 0 && size.height > 0 && <RoomArt room={measureRoom(size.width, size.height)} />}
    </svg>
  );
});

function RoomArt({room}: {room: RoomShape}) {
  let {width, height, left, right, floor, foot, onWall} = room;
  let {tones, seams} = layBoards(room);
  let ground = toPath([[0, foot(0)], [left, floor], [right, floor], [width, foot(width)], [width, height], [0, height]]);
  let skirting = 0.034 * floor;

  return (
    <>
      <defs>
        <linearGradient id="room-wall" x2="0" y2="1">
          <stop offset="0.55" className="room-wall-light" />
          <stop offset="1" className="room-wall-shade" />
        </linearGradient>
        <linearGradient id="room-side" x2="0" y2="1">
          <stop className="room-side-light" />
          <stop offset="1" className="room-side-shade" />
        </linearGradient>
        <radialGradient id="room-wash" cx="0.5" cy="0.1" r="0.62">
          <stop className="room-wash" />
          <stop offset="1" className="room-wash" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="room-ground" x2="0" y2="1">
          <stop className="room-floor-far" />
          <stop offset="1" className="room-floor-near" />
        </linearGradient>
        <linearGradient id="room-ground-shade" x2="0" y2="1">
          <stop stopOpacity="0.2" />
          <stop offset="0.12" stopOpacity="0" />
        </linearGradient>
        <clipPath id="room-ground-clip">
          <path d={ground} />
        </clipPath>
        {/* The same floor runs through all three rooms. */}
        <g id="room-planks">
          {tones.map((path, tone) => (
            <path key={tone} d={path} className={tone < TONES / 2 ? 'room-board-dark' : 'room-board-light'} opacity={Math.abs(tone - (TONES - 1) / 2) * 0.026} />
          ))}
          <path d={seams} className="room-seams" />
        </g>
      </defs>

      <rect x={left} width={right - left} height={floor} fill="url(#room-wall)" />
      <rect x={left} width={right - left} height={floor} fill="url(#room-wash)" />
      <path d={toPath([[0, 0], [left, 0], [left, floor], [0, foot(0)]])} fill="url(#room-side)" />
      <path d={toPath([[width, 0], [right, 0], [right, floor], [width, foot(width)]])} fill="url(#room-side)" />

      <path d={ground} fill="url(#room-ground)" />
      <g clipPath="url(#room-ground-clip)" className="room-boards">
        <use href="#room-planks" />
        <rect y={floor} width={width} height={height - floor} fill="url(#room-ground-shade)" />
      </g>

      <rect className="room-skirting" x={left} y={floor - skirting} width={right - left} height={skirting} />
      <path className="room-skirting-side" d={toPath([[0, foot(0)], onWall(0, skirting), [left, floor - skirting], [left, floor]])} />
      <path className="room-skirting-side" d={toPath([[width, foot(width)], onWall(width, skirting), [right, floor - skirting], [right, floor]])} />

      <Doorway room={room} side="left" />
      <Doorway room={room} side="right" />
    </>
  );
}

/**
 * Through each door is another gallery, painted its own color, and lit even when the lights in here are off.
 * Both are worked out for the wall on the left. The one on the right is its mirror image.
 */
function Doorway({room, side}: {room: RoomShape; side: 'left' | 'right'}) {
  let {width, left, floor, horizon, foot, onWall} = room;
  // Leaves room on the near side for the light switch.
  let near = 0.52 * left;
  let far = 0.82 * left;
  let height = 0.5 * floor;
  let frame = 0.045 * left;
  let skirting = 0.034 * floor;
  let opening = toPath([[near, foot(near)], onWall(near, height), onWall(far, height), [far, foot(far)]]);
  let casing = toPath([
    [near - frame * 1.2, foot(near - frame * 1.2)], onWall(near - frame * 1.2, height * 1.055),
    onWall(far + frame, height * 1.055), [far + frame, foot(far + frame)]
  ]);
  // How thick the wall is, at each side of the doorway.
  let farJamb = 0.11 * left;
  let nearJamb = (farJamb * (foot(near) - horizon)) / (foot(far) - horizon);
  let sill = toPath([[near, foot(near)], [far, foot(far)], [far - farJamb, foot(far)], [near - nearJamb, foot(near)]]);
  // The next room's back wall is in line with this one, with a lamp washing down the part you can see.
  let middle = (near + far - farJamb) / 2;
  let lampSpread = 0.34 * left;
  let across = (y: number) => 0.62 * (y - horizon) * Math.min(1, left / (0.5 * floor));
  let mirror = side === 'right' ? `matrix(-1 0 0 1 ${width} 0)` : undefined;
  let id = (name: string) => `room-${side}-${name}`;
  let fill = (name: string) => `url(#${id(name)})`;

  return (
    <g className="room-doorway" data-side={side} transform={mirror}>
      <defs>
        <clipPath id={id('door')}>
          <path d={opening} />
        </clipPath>
        <linearGradient id={id('wall')} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={floor - height} y2={floor}>
          <stop className="room-next-wall" />
          <stop offset="1" className="room-next-wall-shade" />
        </linearGradient>
        <radialGradient
          id={id('lamp')}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r="1"
          gradientTransform={`translate(${middle} ${floor - 1.02 * height}) scale(${lampSpread} ${0.95 * height})`}>
          <stop className="room-next-light" stopOpacity="0.85" />
          <stop offset="0.45" className="room-next-light" stopOpacity="0.36" />
          <stop offset="1" className="room-next-light" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('floor')} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={floor} y2={foot(near)}>
          <stop className="room-next-floor-far" />
          <stop offset="1" className="room-next-floor-near" />
        </linearGradient>
        <linearGradient id={id('floor-shade')} x2="0" y2="1">
          <stop stopColor="#2a1406" stopOpacity="0.28" />
          <stop offset="1" stopColor="#2a1406" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id('jamb-light')}>
          <stop className="room-next-light" stopOpacity="0.55" />
          <stop offset="1" className="room-next-light" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={id('spill')} gradientUnits="userSpaceOnUse" x1={near} x2={far + across(foot(far))} y1="0" y2="0">
          <stop className="room-next-light" stopOpacity="0.8" />
          <stop offset="1" className="room-next-light" stopOpacity="0" />
        </linearGradient>
        <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={0.1 * (foot(near) - foot(far))} />
        </filter>
      </defs>

      <path className="room-casing" d={casing} />
      <g clipPath={fill('door')}>
        <rect width={left} height={floor} fill={fill('wall')} />
        <rect width={left} height={floor} fill={fill('lamp')} />
        <rect className="room-next-skirting" y={floor - skirting} width={left} height={skirting} />
        <rect y={floor} width={left} height={foot(0) - floor} fill={fill('floor')} />
        {/* Flipped back again, so the boards carry on from the ones in here. */}
        <use href="#room-planks" transform={mirror} />
        <rect y={floor} width={left} height={0.16 * height} fill={fill('floor-shade')} />
        <path className="room-sill" d={sill} />
        <rect className="room-jamb" x={far - farJamb} width={farJamb} height={foot(far)} />
        <rect x={far - farJamb} width={farJamb} height={foot(far)} fill={fill('jamb-light')} />
      </g>
      <g clipPath="url(#room-ground-clip)">
        <path
          className="room-spill"
          fill={fill('spill')}
          filter={fill('soft')}
          d={toPath([[near, foot(near)], [far, foot(far)], [far + across(foot(far)), foot(far)], [near + across(foot(near)), foot(near)]])}
        />
      </g>
    </g>
  );
}
