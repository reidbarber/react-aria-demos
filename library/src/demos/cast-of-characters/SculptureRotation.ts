import {Quaternion, Vector3} from 'three';
import {orientations, type Letter} from './sculptureGeometry';

const STIFFNESS = 38;
const DAMPING = 2 * Math.sqrt(STIFFNESS); // settles as fast as it can without overshooting
const RAMP = 0.22; // seconds for the pull to build up, so it doesn't start with a jolt
const TUMBLE = 0.75; // seconds of extra roll on the way, and how far it goes
const ROLL = 0.95;
const MAX_SPIN = 9; // radians a second that a drag can leave it with
const twistAxis = new Vector3(0.45, 0.8, -0.4).normalize();

/** The turn from one orientation to another, as an axis scaled by its angle. */
function between(from: Quaternion, to: Quaternion) {
  let {x, y, z, w} = to.clone().multiply(from.clone().invert());
  let axis = new Vector3(x, y, z).multiplyScalar(w < 0 ? -1 : 1);
  let sin = axis.length();
  return sin < 1e-6 ? axis.multiplyScalar(2) : axis.multiplyScalar((2 * Math.atan2(sin, Math.abs(w))) / sin);
}

function turnBy(orientation: Quaternion, turn: Vector3) {
  let angle = turn.length();
  if (angle > 0) orientation.premultiply(new Quaternion().setFromAxisAngle(turn.clone().divideScalar(angle), angle)).normalize();
}

/**
 * The object's orientation, and everything that can change it. It's pulled toward its letter by a
 * spring, so its speed never jumps: not at the end, nor when it's sent somewhere else halfway.
 */
export class SculptureRotation {
  current = new Quaternion();
  isDragging = false;
  #velocity = new Vector3();
  #time = Infinity;
  #roll = 0;
  #direction = 1;
  #lastDrag = 0;

  constructor(letter: Letter) {
    this.current.copy(orientations[letter]);
  }

  turnTo(letter: Letter, isInstant = false) {
    this.isDragging = false;
    this.#direction *= -1;
    // A short way to go needs less theater.
    this.#roll = this.current.angleTo(orientations[letter]) < 0.9 ? 0 : ROLL * this.#direction;
    this.#time = isInstant ? Infinity : 0;
    if (isInstant) {
      this.current.copy(orientations[letter]);
      this.#velocity.set(0, 0, 0);
    }
  }

  drag(dx: number, dy: number, pxPerRadian: number) {
    let now = performance.now();
    if (!this.isDragging) this.#velocity.set(0, 0, 0);
    let seconds = Math.min(0.1, Math.max(0.004, (now - this.#lastDrag) / 1000));
    this.isDragging = true;
    this.#lastDrag = now;
    let turn = new Vector3(dy / pxPerRadian, dx / pxPerRadian, 0);
    turnBy(this.current, new Vector3(0, turn.y, 0));
    turnBy(this.current, new Vector3(turn.x, 0, 0));
    this.#velocity.lerp(turn.divideScalar(seconds), 0.4).clampLength(0, MAX_SPIN);
  }

  /** The letter a released object would roll on to, given its momentum. */
  nearest(): Letter {
    // HeldCable still before letting go.
    if (performance.now() - this.#lastDrag > 90) this.#velocity.set(0, 0, 0);
    let ahead = this.current.clone();
    turnBy(ahead, this.#velocity.clone().multiplyScalar(0.1));
    let letters = Object.keys(orientations) as Letter[];
    return letters.sort((a, b) => ahead.angleTo(orientations[a]) - ahead.angleTo(orientations[b]))[0];
  }

  /** Returns true while the object is still moving. */
  step(dt: number, letter: Letter) {
    if (this.isDragging || this.#time === Infinity) return this.isDragging;
    let steps = Math.ceil(dt / 0.006);
    let h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.#time += h;
      // The place it's pulled toward rolls out and back, which makes it tumble on the way.
      let goal = orientations[letter].clone();
      if (this.#time < TUMBLE) turnBy(goal, twistAxis.clone().multiplyScalar(this.#roll * Math.sin((Math.PI * this.#time) / TUMBLE) ** 2));
      let pull = between(this.current, goal).multiplyScalar(STIFFNESS * Math.min(1, this.#time / RAMP));
      this.#velocity.addScaledVector(pull, h).multiplyScalar(Math.exp(-DAMPING * h));
      turnBy(this.current, this.#velocity.clone().multiplyScalar(h));
    }
    let isSettled = this.#time > TUMBLE && this.#velocity.length() < 0.004 && this.current.angleTo(orientations[letter]) < 0.001;
    if (isSettled) {
      this.current.copy(orientations[letter]);
      this.#velocity.set(0, 0, 0);
      this.#time = Infinity;
    }
    return !isSettled;
  }
}
