import {EAR} from '../../shared/pageFold';
import {changeFor, type Money} from './money';

const STEP = 1 / 240;
const ROUNDS = 6;
const GRIP = 0.4;
/** How tall a bill is, next to its width, and how round its corners are. */
export const BILL = 0.43;
const ROUND = 0.03;
/** Points around the edge of a bill, for finding out what it touches. */
const EDGE = [-1, -0.5, 0, 0.5, 1].flatMap(x => [-1, 0, 1].map(y => [x * (0.5 - ROUND), y * (BILL / 2 - ROUND)])).filter(([x, y]) => y !== 0 || Math.abs(x) === 0.5 - ROUND);

type Point = [number, number];

export interface Piece {
  id: number;
  money: Money;
  x: number;
  y: number;
  angle: number;
  /** Where it was a step ago. The difference is its speed. */
  from: {x: number; y: number; angle: number};
  /** A coin's radius. Null for a bill. */
  radius: number | null;
  /** From its middle to its furthest point. */
  reach: number;
  /** How easy it is to push, and to turn. */
  ease: number;
  turn: number;
  /** Seconds until it falls. */
  wait: number;
  /** Taken away: it drops out of the page and nothing touches it. */
  isLeaving: boolean;
}

/**
 * Bills and coins that fall and pile up, as solid rectangles and circles. Every step, each one goes
 * on the way it was going, and is then pushed out of whatever it ended up in.
 */
export class CashPile {
  pieces: Piece[] = [];
  #next = 0;
  #width = 0;
  #height = 0;
  #unit = 0;
  #spare = 0;
  /** Seconds since the last one fell in, and since anything moved. */
  #age = 0;
  #still = 0;

  /** The width of a bill, in pixels: about the same share of any page. */
  get unit() {
    return this.#unit;
  }

  /** Starts over if the page has changed size. Returns whether it did. */
  resize(width: number, height: number) {
    if (width === this.#width && height === this.#height) return false;
    this.#width = width;
    this.#height = height;
    this.#unit = Math.sqrt(width * height) * 0.18;
    this.pieces = [];
    return true;
  }

  /** Adds and takes away as little as possible to make this much. `preferred` goes first, if it can go at all. */
  setAmount(cents: number, preferred: number | null) {
    this.#still = 0;
    this.#age = 0;
    let wanted = changeFor(cents);
    let there = this.pieces.filter(piece => !piece.isLeaving).sort((a, b) => Number(a.id === preferred) - Number(b.id === preferred));
    for (let piece of there) {
      let i = wanted.indexOf(piece.money);
      if (i >= 0) wanted.splice(i, 1);
      else this.#takeAway(piece);
    }
    wanted.forEach((money, i) => this.pieces.push(this.#create(money, 0.01 + i * 0.09)));
  }

  #create(money: Money, wait: number): Piece {
    let unit = this.#unit;
    let radius = 'radius' in money ? money.radius * unit : null;
    let angle = (Math.random() - 0.5) * 1.6;
    let x = this.#width * (0.2 + 0.6 * Math.random());
    let y = -unit * 0.7;
    let from = {x: x - (Math.random() - 0.5) * unit * 2 * STEP, y, angle};
    let ease = radius ? 2 : 1;
    // From the moment of inertia of a circle, and of a rectangle.
    let turn = radius ? (2 * ease) / radius ** 2 : (12 * ease) / ((1 + BILL ** 2) * unit ** 2);
    return {id: this.#next++, money, x, y, angle, from, radius, reach: radius ?? unit * 0.55, ease, turn, wait, isLeaving: false};
  }

  #takeAway(piece: Piece) {
    piece.isLeaving = true;
    piece.from = {x: piece.x, y: piece.y + this.#unit * 5.5 * STEP, angle: piece.angle + (Math.random() - 0.5) * 0.03};
  }

  /** Returns true until everything has come to rest. */
  step(dt: number) {
    this.#spare = Math.min(this.#spare + dt, 0.05);
    while (this.#spare >= STEP) {
      this.#spare -= STEP;
      this.#tick();
    }
    this.pieces = this.pieces.filter(piece => !piece.isLeaving || piece.y < this.#height + this.#unit);
    return this.#still < 0.4;
  }

  /** Skips to where everything comes to rest. */
  settle() {
    this.pieces = this.pieces.filter(piece => !piece.isLeaving);
    for (let i = 0; i < 2400 && this.#still < 0.4; i++) this.#tick();
  }

  #tick() {
    let unit = this.#unit;
    let falling = this.pieces.filter(piece => piece.wait <= 0);
    let solid = falling.filter(piece => !piece.isLeaving);
    for (let piece of this.pieces) {
      if (piece.wait <= 0) continue;
      piece.wait -= STEP;
      this.#age = 0;
      // Not until there's room for it, or it would start out inside something else.
      if (piece.wait <= 0 && solid.some(other => Math.hypot(other.x - piece.x, other.y - piece.y) < other.reach + piece.reach)) piece.wait = 0.03;
    }
    this.#age += STEP;
    // The air gets thicker after a while, so that a pile doesn't shuffle about for ages.
    let calm = 1 - Math.min(0.1, Math.max(0, this.#age - 1) * 0.03);
    for (let piece of falling) {
      let {x, y, angle, from} = piece;
      let drag = piece.isLeaving ? 1 : calm * (piece.radius ? 0.9995 : 0.997);
      piece.from = {x, y, angle};
      piece.x += (x - from.x) * drag;
      piece.y += (y - from.y) * drag + unit * 13 * STEP * STEP;
      piece.angle += (angle - from.angle) * drag;
    }
    for (let round = 0; round < ROUNDS; round++) {
      for (let i = 0; i < solid.length; i++) {
        for (let k = i + 1; k < solid.length; k++) this.#keepApart(solid[i], solid[k]);
        this.#keepIn(solid[i]);
      }
    }
    // How slow counts as still. Resting on something is never perfectly still, so it gets less strict.
    let limit = (0.06 + Math.max(0, this.#age - 1.5) * 0.06) * STEP;
    let isMoving = falling.length < this.pieces.length || solid.length < falling.length;
    for (let piece of solid) {
      // Being squeezed out of a tight spot shouldn't send it flying.
      piece.from.y = Math.min(piece.from.y, piece.y + unit * 1.5 * STEP);
      piece.from.x = Math.max(piece.x - unit * 3 * STEP, Math.min(piece.x + unit * 3 * STEP, piece.from.x));
      if (!piece.radius) piece.from.angle = Math.max(piece.angle - 8 * STEP, Math.min(piece.angle + 8 * STEP, piece.from.angle));
      let {x, y, angle, from} = piece;
      let speed = Math.hypot(x - from.x, y - from.y) / unit + Math.abs(angle - from.angle) * (piece.radius ? piece.radius / unit : 0.5);
      if (speed > limit) isMoving = true;
      // Nearly still is still.
      if (speed < 0.03 * STEP) Object.assign(piece, from);
    }
    this.#still = isMoving ? 0 : this.#still + STEP;
  }

  #keepApart(a: Piece, b: Piece) {
    let room = a.reach + b.reach;
    let [dx, dy] = [b.x - a.x, b.y - a.y];
    let distance = Math.hypot(dx, dy);
    if (distance >= room || distance === 0) return;
    if (a.radius && b.radius) {
      let [nx, ny] = [dx / distance, dy / distance];
      this.#push(a, b, [a.x + nx * a.radius, a.y + ny * a.radius], [nx, ny], room - distance);
    } else {
      for (let point of this.#edgeOf(a)) this.#pushOut(a, point, b);
      for (let point of this.#edgeOf(b)) this.#pushOut(b, point, a);
    }
  }

  /** A coin's middle, or the points around a bill, with the radius of whatever is around them. */
  #edgeOf(piece: Piece): Point[] {
    if (piece.radius) return [[piece.x, piece.y]];
    let [cos, sin] = [Math.cos(piece.angle) * this.#unit, Math.sin(piece.angle) * this.#unit];
    return EDGE.map(([x, y]) => [piece.x + x * cos - y * sin, piece.y + x * sin + y * cos]);
  }

  /** Pushes a piece with a point in a bill out of it, through its nearest side. */
  #pushOut(piece: Piece | null, [x, y]: Point, bill: Piece) {
    if (bill.radius) return;
    let [width, height] = [(0.5 - ROUND) * this.#unit, (BILL / 2 - ROUND) * this.#unit];
    let apart = ROUND * this.#unit + (piece ? (piece.radius ?? ROUND * this.#unit) : 0);
    let [along, across] = toLocal(bill, x, y);
    let [dx, dy] = [along - Math.max(-width, Math.min(width, along)), across - Math.max(-height, Math.min(height, across))];
    let distance = Math.hypot(dx, dy);
    if (distance >= apart) return;
    if (distance === 0) {
      let [toSide, toEdge] = [width - Math.abs(along), height - Math.abs(across)];
      distance = -Math.min(toSide, toEdge);
      [dx, dy] = toSide < toEdge ? [-Math.sign(along) * toSide, 0] : [0, -Math.sign(across) * toEdge];
      if (distance === 0) return;
    }
    let [nx, ny] = [dx / distance, dy / distance];
    let [cos, sin] = [Math.cos(bill.angle), Math.sin(bill.angle)];
    let normal: Point = [nx * cos - ny * sin, nx * sin + ny * cos];
    let inset = piece ? (piece.radius ?? ROUND * this.#unit) : 0;
    this.#push(bill, piece, [x - normal[0] * inset, y - normal[1] * inset], normal, apart - distance);
  }

  /** Moves two pieces apart where they touch. Without a second one, the first has hit something that can't move. */
  #push(a: Piece, b: Piece | null, [x, y]: Point, [nx, ny]: Point, depth: number) {
    let [ax, ay] = [x - a.x, y - a.y];
    let [bx, by] = b ? [x - b.x, y - b.y] : [0, 0];
    let along = (nx: number, ny: number, amount: number) => {
      let [turnA, turnB] = [ax * ny - ay * nx, bx * ny - by * nx];
      let push = amount / (a.ease + a.turn * turnA ** 2 + (b ? b.ease + b.turn * turnB ** 2 : 0));
      a.x -= nx * push * a.ease;
      a.y -= ny * push * a.ease;
      a.angle -= turnA * push * a.turn;
      if (!b) return;
      b.x += nx * push * b.ease;
      b.y += ny * push * b.ease;
      b.angle += turnB * push * b.turn;
    };
    along(nx, ny, depth);
    // They also drag on each other as they slide past.
    let speedOf = (piece: Piece, x: number, y: number) => {
      let turned = piece.angle - piece.from.angle;
      return (piece.x - piece.from.x - turned * y) * -ny + (piece.y - piece.from.y + turned * x) * nx;
    };
    let slide = (b ? speedOf(b, bx, by) : 0) - speedOf(a, ax, ay);
    along(-ny, nx, -Math.max(-depth * GRIP, Math.min(depth * GRIP, slide)));
  }

  #keepIn(piece: Piece) {
    let radius = piece.radius ?? ROUND * this.#unit;
    let [width, height] = [this.#width, this.#height];
    let corner = EAR + 16;
    let stop = ([x, y]: Point, nx: number, ny: number, depth: number) => depth > 0 && this.#push(piece, null, [x + nx * radius, y + ny * radius], [nx, ny], depth);
    for (let point of this.#edgeOf(piece)) {
      let [x, y] = point;
      stop(point, 0, 1, y + radius - height);
      stop(point, -1, 0, radius - x);
      stop(point, 1, 0, x + radius - width);
      // The turned-up corner of the page is as solid as the floor, with a little breathing room.
      let [inside, under] = [x + radius - width + corner, y + radius - height + corner];
      if (inside > 0 && under > 0) stop(point, ...((inside < under ? [1, 0, inside] : [0, 1, under]) as [number, number, number]));
    }
    this.#pushOut(null, [width - corner, height - corner], piece);
  }
}

/** A point as seen from a piece: along it, and across it. */
function toLocal({x, y, angle}: Piece, px: number, py: number) {
  let [dx, dy] = [px - x, py - y];
  let [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [dx * cos + dy * sin, dy * cos - dx * sin];
}
