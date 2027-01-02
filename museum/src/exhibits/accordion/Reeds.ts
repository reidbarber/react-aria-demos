import {noteFrequency} from '../../shared/noteFrequency';
import type {FoldId} from './folds';

/** One chord for each fold, as MIDI notes. */
const PULL: Record<FoldId, number[]> = {
  bellows: [48, 60, 64, 67],
  reeds: [53, 60, 65, 69],
  name: [55, 59, 62, 67]
};
/** Like a button accordion, it plays something else on the way back in. */
const SQUEEZE = [43, 59, 62, 65];

/** Plays a short chord each time the bellows move. */
export class Reeds {
  #audio = new AudioContext();
  #out: AudioNode;
  #breath: GainNode | null = null;

  constructor() {
    let tone = new BiquadFilterNode(this.#audio, {type: 'lowpass', frequency: 2300});
    tone.connect(this.#audio.destination);
    this.#out = tone;
  }

  pull(fold: FoldId) {
    this.#play(PULL[fold], 0.75);
  }

  squeeze() {
    this.#play(SQUEEZE, 0.5);
  }

  close() {
    if (this.#audio.state !== 'closed') void this.#audio.close().catch(() => {});
  }

  #play(notes: number[], length: number) {
    void this.#audio.resume().catch(() => {});
    let now = this.#audio.currentTime;
    // The bellows can only move one way at a time.
    if (this.#breath) {
      let {gain} = this.#breath;
      if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(now);
      else gain.cancelScheduledValues(now);
      gain.setTargetAtTime(0, now, 0.02);
    }

    // It gets louder as the air gets going, and fades as the bellows come to rest.
    let breath = new GainNode(this.#audio, {gain: 0});
    breath.gain.setValueAtTime(0, now);
    breath.gain.linearRampToValueAtTime(0.05, now + 0.09);
    breath.gain.setValueAtTime(0.05, now + length * 0.45);
    breath.gain.linearRampToValueAtTime(0, now + length);
    breath.connect(this.#out);
    this.#breath = breath;

    for (let note of notes) {
      // Two reeds for every note, a little out of tune with each other, give it that wobble.
      for (let detune of [-7, 7]) {
        let reed = new OscillatorNode(this.#audio, {type: 'sawtooth', frequency: noteFrequency(note), detune});
        reed.connect(breath);
        reed.start(now);
        reed.stop(now + length);
      }
    }
  }
}
