/** Moves a number toward its goal like a critically damped spring. */
export class SpringValue {
  value: number;
  velocity = 0;
  constructor(value = 0) {
    this.value = value;
  }
  /** Returns true while still moving. */
  step(goal: number, dt: number, stiffness = 260, damping = 2 * Math.sqrt(stiffness)) {
    let steps = Math.ceil(dt / 0.008);
    let h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.velocity += (stiffness * (goal - this.value) - damping * this.velocity) * h;
      this.value += this.velocity * h;
    }
    if (Math.abs(goal - this.value) < 1e-4 && Math.abs(this.velocity) < 1e-3) {
      this.value = goal;
      this.velocity = 0;
      return false;
    }
    return true;
  }
  jump(value: number) {
    this.value = value;
    this.velocity = 0;
  }
}
