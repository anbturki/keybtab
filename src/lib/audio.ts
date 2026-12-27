const CLICK_SECONDS = 0.035;
const CLICK_GAIN = 0.35;
const CLICK_FILTER_HZ = 1800;
const NOTE_GAIN = 0.07;

const SUCCESS_NOTES = [523.25, 659.25, 783.99, 1046.5];
const STEP_NOTES = [659.25, 880];
const FAIL_NOTES = [329.63, 261.63];

let context: AudioContext | undefined;

function audio(): AudioContext | undefined {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") {
      void context.resume();
    }
    return context;
  } catch {
    return undefined;
  }
}

function playNote(
  ctx: AudioContext,
  frequency: number,
  start: number,
  seconds: number,
  type: OscillatorType = "sine",
  gainValue = NOTE_GAIN,
): void {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds);
}

function playMelody(
  notes: readonly number[],
  spacing: number,
  seconds: number,
): void {
  const ctx = audio();
  if (ctx === undefined) {
    return;
  }
  notes.forEach((frequency, index) => {
    playNote(ctx, frequency, ctx.currentTime + index * spacing, seconds);
  });
}

export function playKeyClick(): void {
  const ctx = audio();
  if (ctx === undefined) {
    return;
  }
  const frames = Math.floor(ctx.sampleRate * CLICK_SECONDS);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < frames; index += 1) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / frames) ** 3;
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  filter.type = "highpass";
  filter.frequency.value = CLICK_FILTER_HZ;
  gain.gain.value = CLICK_GAIN;
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playWrong(): void {
  const ctx = audio();
  if (ctx === undefined) {
    return;
  }
  playNote(ctx, 150, ctx.currentTime, 0.16, "sawtooth", 0.06);
  playNote(ctx, 110, ctx.currentTime + 0.05, 0.14, "square", 0.04);
}

export function playStepDone(): void {
  playMelody(STEP_NOTES, 0.09, 0.14);
}

export function playSuccess(): void {
  playMelody(SUCCESS_NOTES, 0.11, 0.3);
}

export function playFail(): void {
  playMelody(FAIL_NOTES, 0.18, 0.35);
}

export function playPop(): void {
  const ctx = audio();
  if (ctx === undefined) {
    return;
  }
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(720, ctx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    180,
    ctx.currentTime + 0.12,
  );
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.14);
}
