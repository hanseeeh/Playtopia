import { prefs } from './storage';

let context: AudioContext | null = null;
let muted = false;

export function loadMuted() {
  muted = prefs.get('muted', false);
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  prefs.set('muted', value);
  if (value) context?.suspend();
  return value;
}

function tone(freq: number, duration: number, type: OscillatorType, gain = 0.06, to?: number) {
  if (muted) return;

  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();

  const oscillator = context.createOscillator();
  const amp = context.createGain();
  const now = context.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, now);
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(amp).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function melody(notes: [number, number][], type: OscillatorType, gain = 0.06) {
  let delay = 0;
  for (const [freq, ms] of notes) {
    setTimeout(() => tone(freq, ms / 1000, type, gain), delay);
    delay += ms;
  }
}

export const sfx = {
  click: () => tone(320, 0.05, 'triangle', 0.05),
  move: () => tone(220, 0.04, 'square', 0.035),
  pick: () => tone(520, 0.08, 'triangle', 0.06, 780),
  place: () => tone(180, 0.1, 'sine', 0.07, 120),
  bad: () => tone(200, 0.3, 'sawtooth', 0.05, 70),
  good: () => melody([[523, 70], [659, 70], [784, 110]], 'triangle'),
  win: () => melody([[523, 90], [659, 90], [784, 90], [1047, 220]], 'triangle'),
  lose: () => melody([[392, 130], [311, 130], [233, 300]], 'sawtooth', 0.045),
};
