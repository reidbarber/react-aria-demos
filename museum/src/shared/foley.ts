/**
 * Subtle synthesized mechanical foley for the non-musical exhibits, matching the acoustic care of
 * the car radio and accordion. Created lazily on the first user interaction.
 */

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function getAudio() {
  if (typeof AudioContext === 'undefined') return null;
  try {
    if (context?.state === 'closed') {
      context = null;
      noise = null;
    }
    context ??= new AudioContext();
    if (context.state !== 'running') void context.resume().catch(() => {});
    if (!noise) {
      noise = context.createBuffer(1, Math.round(context.sampleRate * 0.4), context.sampleRate);
      let data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    return {audio: context, noise};
  } catch {
    return null;
  }
}

function burst(
  audio: AudioContext,
  buffer: AudioBuffer,
  at: number,
  length: number,
  frequency: number,
  q: number,
  volume: number,
  type: BiquadFilterType = 'bandpass'
) {
  let source = audio.createBufferSource();
  source.buffer = buffer;
  let filter = audio.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(frequency, at);
  filter.Q.setValueAtTime(q, at);
  let gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(at, Math.random() * 0.15);
  source.stop(at + length + 0.01);
}

function ping(
  audio: AudioContext,
  at: number,
  startHz: number,
  endHz: number,
  length: number,
  volume: number,
  type: OscillatorType = 'sine'
) {
  let osc = audio.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(startHz, at);
  if (endHz !== startHz) osc.frequency.exponentialRampToValueAtTime(endHz, at + length);
  let gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.01);
}

/** Crisp two-stage Bakelite toggle snap. */
export function playSwitchSnap(isOn: boolean) {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.014, 2800, 3, 0.04);
  burst(ctx.audio, ctx.noise, now + 0.014, 0.026, isOn ? 1850 : 1280, 2.4, 0.09);
  ping(ctx.audio, now + 0.014, isOn ? 520 : 380, isOn ? 240 : 170, 0.032, 0.05, 'triangle');
}

/** Soft metallic carriage latch when pushing the toaster lever down. */
export function playToasterLatch() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.035, 1400, 2, 0.055);
  ping(ctx.audio, now, 280, 140, 0.045, 0.04, 'triangle');
}

/** Classic spring-loaded toaster pop with a subtle chrome ring. */
export function playToasterPop() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.045, 2200, 1.8, 0.09);
  ping(ctx.audio, now, 420, 690, 0.05, 0.055, 'triangle');
  ping(ctx.audio, now + 0.008, 2150, 2080, 0.14, 0.025, 'sine');
}

/** Metallic nickel drop followed by the winding ratchet. */
export function playCoinInsert() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  ping(ctx.audio, now, 3480, 3420, 0.095, 0.04, 'sine');
  ping(ctx.audio, now + 0.012, 5240, 5160, 0.08, 0.028, 'sine');
  for (let i = 0; i < 3; i++) {
    burst(ctx.audio, ctx.noise, now + 0.14 + i * 0.075, 0.022, 2400 + i * 240, 4, 0.045);
  }
}

/** Muted mechanical flag drop when the parking meter runs out. */
export function playMeterExpire() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.04, 720, 1.6, 0.065);
  ping(ctx.audio, now, 190, 95, 0.06, 0.05, 'triangle');
}

/** Subtle brushed silver shimmer as the cloche lifts. */
export function playClocheLift() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  ping(ctx.audio, now + 0.08, 1760, 1750, 0.22, 0.024, 'sine');
  ping(ctx.audio, now + 0.08, 2640, 2620, 0.18, 0.014, 'sine');
}

/** Crisp manila cardstock slide as a folder lifts forward. */
export function playFolderSlide() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.09, 1700, 1.2, 0.055);
  burst(ctx.audio, ctx.noise, now + 0.06, 0.05, 950, 1.5, 0.035);
}

/** Quiet organic rustle when expanding or folding a bonsai branch. */
export function playBranchRustle() {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  burst(ctx.audio, ctx.noise, now, 0.1, 3100, 1.4, 0.035);
}

/** Delicate paper-diorama tap when stepping along the trail. */
export function playTrailStep(isGoingBack: boolean) {
  let ctx = getAudio();
  if (!ctx) return;
  let now = ctx.audio.currentTime;
  ping(ctx.audio, now, isGoingBack ? 620 : 740, isGoingBack ? 460 : 880, 0.045, 0.032, 'sine');
}
