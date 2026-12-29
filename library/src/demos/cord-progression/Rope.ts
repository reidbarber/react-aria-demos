export type Point = {x: number; y: number};

const POINTS = 15;
const GRAVITY = 210;
const STEP = 1 / 120;
const DRAG = 0.966;
const ITERATIONS = 48;
/** The plug is heavier than the cable, so the end swings and the cable follows. */
const PLUG_WEIGHT = 5;

/** A cable that hangs from one point, with an end that's either held somewhere or dangling. */
export class Rope {
  points: Point[];
  #before: Point[];
  #anchor: Point;
  #slack: number;
  #length: number;
  #spare = 0;
  /** How fast it's still moving, roughly. */
  energy = 1;

  /** `slack` is how long it is while it dangles. */
  constructor(anchor: Point, slack: number) {
    this.#anchor = anchor;
    this.#slack = slack;
    this.#length = slack;
    this.points = Array.from({length: POINTS}, (_, i) => ({x: anchor.x, y: anchor.y + (slack * i) / (POINTS - 1)}));
    this.#before = this.points.map(p => ({...p}));
  }

  get end() {
    return this.points[POINTS - 1];
  }

  /** Which way the end points, in degrees from straight down. */
  get tilt() {
    let [a, b] = [this.points[POINTS - 3], this.end];
    return (Math.atan2(a.x - b.x, b.y - a.y) * 180) / Math.PI;
  }

  /** A shake that starts at the top and travels down. */
  pluck(by: number) {
    this.points[2].x += by;
    this.points[3].x -= by / 2;
  }

  step(dt: number, hold: Point | null) {
    this.#spare += dt;
    while (this.#spare >= STEP) {
      this.#spare -= STEP;
      this.#tick(hold);
    }
  }

  /** Skips to where it comes to rest. */
  settle(hold: Point | null, ticks: number) {
    for (let i = 0; i < ticks; i++) this.#tick(hold);
  }

  #tick(hold: Point | null) {
    let {points} = this;
    // It feeds out of its box as it's pulled, sagging more the further sideways it reaches, and back in when let go.
    let reach = this.#slack;
    if (hold) {
      let dx = Math.abs(hold.x - this.#anchor.x);
      let distance = Math.hypot(dx, hold.y - this.#anchor.y);
      reach = distance * (1 + (dx / (distance || 1)) * 0.075) + 0.6;
    }
    this.#length += (reach - this.#length) * (hold ? 0.12 : 0.024);
    let fastest = 0;
    points.forEach((p, i) => {
      let q = this.#before[i];
      let [vx, vy] = [(p.x - q.x) * DRAG, (p.y - q.y) * DRAG];
      fastest = Math.max(fastest, Math.abs(vx), Math.abs(vy));
      [q.x, q.y] = [p.x, p.y];
      p.x += vx;
      p.y += vy + GRAVITY * STEP * STEP;
    });
    let link = this.#length / (POINTS - 1);
    // Strain relief: the cable leaves the box downward and eases cleanly into the top of the plug.
    if (hold) {
      points[1].x += (this.#anchor.x - points[1].x) * 0.04;
      points[1].y += (this.#anchor.y + link - points[1].y) * 0.04;
      points[POINTS - 2].x += (hold.x - points[POINTS - 2].x) * 0.035;
      points[POINTS - 2].y += (hold.y - link - points[POINTS - 2].y) * 0.035;
      points[POINTS - 3].x += (hold.x - points[POINTS - 3].x) * 0.012;
      points[POINTS - 3].y += (hold.y - link * 2 - points[POINTS - 3].y) * 0.012;
    }
    for (let k = 0; k < ITERATIONS; k++) {
      Object.assign(points[0], this.#anchor);
      if (hold) Object.assign(this.end, hold);
      for (let i = 1; i < POINTS; i++) {
        let [a, b] = [points[i - 1], points[i]];
        let [dx, dy] = [b.x - a.x, b.y - a.y];
        let distance = Math.hypot(dx, dy) || 1e-6;
        // A cable can go slack, but it can't stretch.
        if (distance < link) continue;
        let share = i === POINTS - 1 ? 1 / (1 + PLUG_WEIGHT) : 0.5;
        let excess = (distance - link) / distance;
        a.x += dx * excess * (1 - share);
        a.y += dy * excess * (1 - share);
        b.x -= dx * excess * share;
        b.y -= dy * excess * share;
      }
    }
    Object.assign(points[0], this.#anchor);
    if (hold) Object.assign(this.end, hold);
    this.energy += (fastest + Math.abs(reach - this.#length) * 0.01 - this.energy) * 0.05;
  }

  /** A smooth line through its points. */
  get path() {
    let n = (v: number) => v.toFixed(2);
    let [first, ...rest] = this.points;
    let d = `M${n(first.x)} ${n(first.y)}`;
    rest.forEach((p, i) => {
      let next = rest[i + 1];
      d += next ? `Q${n(p.x)} ${n(p.y)} ${n((p.x + next.x) / 2)} ${n((p.y + next.y) / 2)}` : `L${n(p.x)} ${n(p.y)}`;
    });
    return d;
  }
}
