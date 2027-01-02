import jazz from './audio/jazz.mp3';
import latin from './audio/latin.mp3';
import news from './audio/news.mp3';
import rock from './audio/rock.mp3';
import waltz from './audio/waltz.mp3';
import type {StationId} from './stations';

/** How long the static lasts between stations, which is about how long the needle takes. */
const STATIC = 0.32;

/** How long the end of a song overlaps its start, in seconds, so you can't hear it go around. */
const OVERLAP = 1.5;

/** Evens out the stations. This recording is quieter than the rest. */
const GAIN: Partial<Record<StationId, number>> = {latin: 1.4};

/**
 * Public-domain and CC0 clips for each station:
 * - jazz: "Blues for Mundy" — U.S. Air Force Band, Airmen of Note (2011, PD-USGov)
 * - rock: "Secret Agent Rock" — John Bartmann (2018, CC0 1.0)
 * - waltz: "Strauss Waltz Medley" — U.S. Air Force Strings (PD-USGov)
 * - latin: "Uno Mas" — U.S. Air Force Band, Airmen of Note (1972, PD-USGov)
 * - news: "X-15 Aloft" — Universal Newsreel (1959, PD-Universal Newsreel)
 */
const STATIONS: Record<StationId, string> = {jazz, rock, waltz, latin, news};

interface Channel {
  gain: GainNode;
  sources: AudioBufferSourceNode[];
}

/** A small speaker, playing whichever station it's tuned to. */
export class RadioReceiver {
  #audio = new AudioContext();
  #speaker: AudioNode;
  #volume: GainNode;
  #noise: AudioBuffer;
  #buffers = new Map<StationId, AudioBuffer>();
  #pending = new Map<StationId, Promise<AudioBuffer | null>>();
  #abort = new AbortController();
  /** The station that's on. Each gets its own, so the last one can't be heard under the next. */
  #channel: Channel | null = null;
  #station: StationId | null = null;
  #tuning = 0;
  #closed = false;

  constructor(volume = 0.6) {
    let audio = this.#audio;
    // Not much bass or treble makes it out of a dashboard, and the paper cone pushes the midrange.
    let bass = new BiquadFilterNode(audio, {type: 'highpass', frequency: 210});
    let body = new BiquadFilterNode(audio, {type: 'peaking', frequency: 1400, Q: 0.9, gain: 2.5});
    let treble = new BiquadFilterNode(audio, {type: 'lowpass', frequency: 3800});
    let limiter = new DynamicsCompressorNode(audio);
    this.#volume = new GainNode(audio, {gain: volume});
    bass.connect(body).connect(treble).connect(this.#volume).connect(limiter).connect(audio.destination);
    this.#speaker = bass;

    this.#noise = new AudioBuffer({length: audio.sampleRate * 2, sampleRate: audio.sampleRate});
    let data = this.#noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  resume() {
    if (!this.#closed && this.#audio.state !== 'running') void this.#audio.resume().catch(() => {});
  }

  /** From 0 to 1. Gets there gradually, so turning the knob doesn't crackle. */
  setVolume(level: number) {
    if (this.#closed) return;
    this.resume();
    this.#volume.gain.setTargetAtTime(level, this.#audio.currentTime, 0.02);
  }

  /** Moves to a station through a burst of static, or goes quiet. */
  tune(station: StationId | null) {
    if (station === this.#station) return;
    this.#station = station;
    let turn = ++this.#tuning;
    this.#mute();
    if (!station || this.#closed) return;

    void this.#audio.resume().catch(() => {});
    let audio = this.#audio;
    let now = audio.currentTime;
    let channel: Channel = {gain: new GainNode(audio, {gain: 1}), sources: []};
    channel.gain.connect(this.#speaker);
    this.#channel = channel;

    // Static stays up while the needle moves, and holds softly if the first clip is still loading.
    let staticSource = new AudioBufferSourceNode(audio, {buffer: this.#noise, loop: true});
    let staticGain = new GainNode(audio, {gain: 0});
    staticGain.gain.setValueAtTime(0, now);
    staticGain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    staticSource
      .connect(new BiquadFilterNode(audio, {type: 'bandpass', frequency: 1600, Q: 0.7}))
      .connect(staticGain)
      .connect(channel.gain);
    staticSource.start(now, Math.random());
    channel.sources.push(staticSource);

    void this.#load(station).then(buffer => {
      if (this.#closed || this.#tuning !== turn || this.#channel !== channel) return;
      let startAt = Math.max(now + STATIC, audio.currentTime);
      let fadeAt = Math.max(audio.currentTime, startAt - 0.04);

      staticGain.gain.cancelScheduledValues(fadeAt);
      staticGain.gain.setValueAtTime(0.14, fadeAt);
      staticGain.gain.linearRampToValueAtTime(0, fadeAt + 0.08);
      try {
        staticSource.stop(fadeAt + 0.1);
      } catch {
        // Already stopped.
      }

      if (!buffer) return;

      let program = new AudioBufferSourceNode(audio, {buffer, loop: true});
      let programGain = new GainNode(audio, {gain: 0});
      programGain.gain.setValueAtTime(0, fadeAt);
      programGain.gain.linearRampToValueAtTime(0.85 * (GAIN[station] ?? 1), fadeAt + 0.08);
      program.connect(programGain).connect(channel.gain);
      // Music stations keep running on the dial; the newsreel starts at the top of the report.
      let offset = station === 'news' || buffer.duration <= 0 ? 0 : (performance.now() / 1000) % buffer.duration;
      program.start(fadeAt, offset);
      channel.sources.push(program);
    });
  }

  close() {
    this.#closed = true;
    this.#station = null;
    this.#tuning++;
    this.#abort.abort();
    this.#mute();
    if (this.#audio.state === 'closed') return;
    // Leaves time to fade, so it doesn't end in a click.
    setTimeout(() => {
      if (this.#audio.state !== 'closed') void this.#audio.close().catch(() => {});
    }, 100);
  }

  #load(station: StationId): Promise<AudioBuffer | null> {
    let cached = this.#buffers.get(station);
    if (cached) return Promise.resolve(cached);
    let pending = this.#pending.get(station);
    if (!pending) {
      pending = this.#fetchBuffer(station).finally(() => this.#pending.delete(station));
      this.#pending.set(station, pending);
    }
    return pending;
  }

  async #fetchBuffer(station: StationId): Promise<AudioBuffer | null> {
    try {
      let response = await fetch(STATIONS[station], {signal: this.#abort.signal});
      if (!response.ok || this.#closed) return null;
      let bytes = await response.arrayBuffer();
      if (this.#closed || this.#audio.state === 'closed') return null;
      let buffer = await this.#audio.decodeAudioData(bytes);
      // The newsreel finishes with a pause of its own, and starts from the top.
      if (station !== 'news') buffer = overlapEnds(buffer);
      this.#buffers.set(station, buffer);
      return buffer;
    } catch {
      return null;
    }
  }

  #mute() {
    let active = this.#channel;
    if (!active) return;
    this.#channel = null;
    let now = this.#audio.currentTime;
    active.gain.gain.cancelScheduledValues(now);
    active.gain.gain.setTargetAtTime(0, now, 0.012);
    setTimeout(() => {
      for (let source of active.sources) {
        try {
          source.stop();
        } catch {
          // Already stopped.
        }
      }
      active.gain.disconnect();
    }, 90);
  }
}

/** Mixes the end of a clip into its start, both at equal power, and leaves it off the end. Looping it then carries straight on. */
function overlapEnds(clip: AudioBuffer): AudioBuffer {
  let {numberOfChannels, sampleRate} = clip;
  let overlap = Math.min(Math.round(OVERLAP * sampleRate), Math.floor(clip.length / 2));
  let length = clip.length - overlap;
  let loop = new AudioBuffer({numberOfChannels, sampleRate, length});
  for (let channel = 0; channel < numberOfChannels; channel++) {
    let from = clip.getChannelData(channel);
    let to = loop.getChannelData(channel);
    to.set(from.subarray(0, length));
    for (let i = 0; i < overlap; i++) {
      let angle = (i / overlap) * (Math.PI / 2);
      to[i] = from[i] * Math.sin(angle) + from[length + i] * Math.cos(angle);
    }
  }
  return loop;
}
