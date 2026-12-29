import type {CableId, CableConnections, SocketId} from './usePatchBay';

const TEMPO = 104;
const STEP = 60 / TEMPO / 4; // a sixteenth note
const AHEAD = 0.12; // seconds of music to have ready
const BARS = 4;

const note = (n: number) => 440 * 2 ** ((n - 69) / 12);
// A minor, F, C and G, one bar each, as MIDI note numbers.
const ROOTS = [45, 41, 48, 43];
const CHORDS = [[57, 60, 64, 67], [57, 60, 65, 69], [55, 60, 64, 67], [55, 59, 62, 67]];
const TUNE: Record<number, number> = {0: 76, 3: 74, 6: 72, 10: 69, 16: 72, 19: 74, 22: 76, 28: 72, 32: 79, 35: 76, 38: 74, 42: 72, 48: 74, 51: 71, 54: 67, 58: 71, 60: 74};

/** Four parts that keep time with each other, whether or not they're plugged in to anything. */
export class AudioMixer {
  #audio = new AudioContext();
  #master: GainNode;
  #sockets: Record<SocketId, AudioNode>;
  #parts: Record<CableId, {out: GainNode; meter: AnalyserNode; socket: SocketId | null}>;
  #noise: AudioBuffer;
  #samples = new Uint8Array(256);
  #step = 0;
  #next = 0;
  #timer = 0;

  constructor() {
    let audio = this.#audio;
    let limiter = audio.createDynamicsCompressor();
    limiter.connect(audio.destination);
    this.#master = new GainNode(audio, {gain: 0.55});
    this.#master.connect(limiter);
    this.#sockets = {speaker: this.#master, echo: this.#echo(), underwater: this.#underwater(), telephone: this.#telephone()};
    let part = () => {
      let out = new GainNode(audio, {gain: 0});
      let meter = new AnalyserNode(audio, {fftSize: 256});
      out.connect(meter);
      return {out, meter, socket: null};
    };
    this.#parts = {beat: part(), bass: part(), chords: part(), tune: part()};
    this.#noise = new AudioBuffer({length: audio.sampleRate / 2, sampleRate: audio.sampleRate});
    let data = this.#noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  #echo() {
    let input = new GainNode(this.#audio);
    let delay = new DelayNode(this.#audio, {delayTime: STEP * 3});
    let feedback = new GainNode(this.#audio, {gain: 0.55});
    input.connect(this.#master);
    input.connect(delay).connect(feedback).connect(delay);
    delay.connect(new GainNode(this.#audio, {gain: 0.7})).connect(this.#master);
    return input;
  }

  #underwater() {
    let filter = new BiquadFilterNode(this.#audio, {type: 'lowpass', frequency: 420, Q: 5});
    let wobble = new OscillatorNode(this.#audio, {frequency: 0.7});
    wobble.connect(new GainNode(this.#audio, {gain: 190})).connect(filter.frequency);
    wobble.start();
    filter.connect(new GainNode(this.#audio, {gain: 1.5})).connect(this.#master);
    return filter;
  }

  #telephone() {
    let low = new BiquadFilterNode(this.#audio, {type: 'highpass', frequency: 900, Q: 1});
    let crackle = new WaveShaperNode(this.#audio, {curve: Float32Array.from({length: 257}, (_, i) => Math.tanh(((i - 128) / 128) * 9))});
    let high = new BiquadFilterNode(this.#audio, {type: 'lowpass', frequency: 2600, Q: 2});
    low.connect(crackle).connect(high).connect(new GainNode(this.#audio, {gain: 0.32})).connect(this.#master);
    return low;
  }

  play(connections: CableConnections) {
    let isPlaying = Object.values(connections).some(Boolean);
    if (isPlaying) this.#audio.resume();
    for (let [id, socket] of Object.entries(connections) as [CableId, SocketId | null][]) {
      let part = this.#parts[id];
      if (part.socket === socket) continue;
      let {gain} = part.out;
      let now = this.#audio.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
      if (part.socket) part.out.disconnect(this.#sockets[part.socket]);
      if (socket) {
        part.out.connect(this.#sockets[socket]);
        gain.linearRampToValueAtTime(1, now + 0.03);
      }
      part.socket = socket;
    }
    if (isPlaying && !this.#timer) {
      this.#step = 0;
      this.#next = this.#audio.currentTime + 0.05;
      this.#timer = window.setInterval(() => this.#fill(), 25);
    } else if (!isPlaying) {
      clearInterval(this.#timer);
      this.#timer = 0;
    }
  }

  /** How loud a part is right now, from 0 to 1. */
  level(id: CableId) {
    let {meter, socket} = this.#parts[id];
    if (!socket) return 0;
    meter.getByteTimeDomainData(this.#samples);
    return Math.min(1, this.#samples.reduce((peak, n) => Math.max(peak, Math.abs(n - 128)), 0) / 70);
  }

  stop() {
    clearInterval(this.#timer);
    this.#audio.close();
  }

  #fill() {
    // After a long pause, like a laptop going to sleep, carry on from now.
    if (this.#next < this.#audio.currentTime - 0.2) this.#next = this.#audio.currentTime + 0.05;
    while (this.#next < this.#audio.currentTime + AHEAD) {
      this.#playStep(this.#step, this.#next);
      this.#step = (this.#step + 1) % (16 * BARS);
      this.#next += STEP;
    }
  }

  #playStep(step: number, at: number) {
    let bar = Math.floor(step / 16);
    let s = step % 16;
    if (s % 4 === 0 || s === 14) this.#kick(at);
    if (s === 4 || s === 12) this.#hit(at, 0.17, 1500, 0.5);
    if (s % 2 === 0) this.#hit(at, s % 4 === 2 ? 0.09 : 0.03, 7000, 0.22);
    if ([0, 3, 6, 8, 11, 14].includes(s)) this.#tone('bass', 'sawtooth', ROOTS[bar] + (s === 11 ? 12 : 0) - 12, at, STEP * 1.7, 0.5, 520);
    if (s === 0 || s === 6 || s === 12) for (let n of CHORDS[bar]) this.#tone('chords', 'triangle', n, at, STEP * 3.4, 0.2, 2400);
    if (TUNE[step]) this.#tone('tune', 'square', TUNE[step], at, STEP * 2.6, 0.2, 3200);
  }

  #tone(id: CableId, type: OscillatorType, n: number, at: number, length: number, volume: number, brightness: number) {
    let oscillator = new OscillatorNode(this.#audio, {type, frequency: note(n)});
    let filter = new BiquadFilterNode(this.#audio, {frequency: brightness});
    let envelope = new GainNode(this.#audio, {gain: 0});
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + length);
    oscillator.connect(filter).connect(envelope).connect(this.#parts[id].out);
    oscillator.start(at);
    oscillator.stop(at + length);
  }

  #kick(at: number) {
    let oscillator = new OscillatorNode(this.#audio, {frequency: 150});
    let envelope = new GainNode(this.#audio);
    oscillator.frequency.setValueAtTime(150, at);
    oscillator.frequency.exponentialRampToValueAtTime(44, at + 0.11);
    envelope.gain.setValueAtTime(0.95, at);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
    oscillator.connect(envelope).connect(this.#parts.beat.out);
    oscillator.start(at);
    oscillator.stop(at + 0.3);
  }

  #hit(at: number, length: number, brightness: number, volume: number) {
    let source = new AudioBufferSourceNode(this.#audio, {buffer: this.#noise});
    let filter = new BiquadFilterNode(this.#audio, {type: 'highpass', frequency: brightness});
    let envelope = new GainNode(this.#audio);
    envelope.gain.setValueAtTime(volume, at);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(envelope).connect(this.#parts.beat.out);
    source.start(at);
    source.stop(at + length);
  }
}
