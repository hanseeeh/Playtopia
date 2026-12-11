/**
 * Efek suara generatif lewat Web Audio API — tanpa satu pun berkas audio,
 * jadi repo tetap ringan dan tidak ada aset yang perlu diunduh.
 *
 * AudioContext baru dibuat setelah interaksi pertama pengguna, karena
 * browser memblokir audio yang dimulai tanpa gesture.
 */

import { prefs } from './storage';

type OscType = OscillatorType;

let ctx: AudioContext | null = null;
let muted = false;

/** Dipanggil sekali dari sisi klien saat shell dipasang. */
export function initSound(): boolean {
  muted = prefs.get<boolean>('muted', false);
  return muted;
}

function ensureContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export interface ToneOptions {
  freq?: number;
  /** Frekuensi akhir, untuk efek naik atau turun. */
  to?: number | null;
  /** Durasi dalam detik. */
  dur?: number;
  type?: OscType;
  gain?: number;
}

export function tone({ freq = 440, to = null, dur = 0.12, type = 'square', gain = 0.06 }: ToneOptions = {}): void {
  const ac = ensureContext();
  if (!ac) return;

  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const now = ac.currentTime;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + dur);

  // Attack-decay singkat supaya tidak terdengar "klik" di awal dan akhir.
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(amp).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

/** Memainkan urutan nada. Tiap entri: [frekuensi, durasiMs] */
export function melody(notes: ReadonlyArray<[number, number]>, { type = 'square' as OscType, gain = 0.06 } = {}): void {
  let delay = 0;
  for (const [freq, ms] of notes) {
    window.setTimeout(() => tone({ freq, dur: ms / 1000, type, gain }), delay);
    delay += ms;
  }
}

export const sfx = {
  click: () => tone({ freq: 320, dur: 0.05, type: 'triangle', gain: 0.05 }),
  move: () => tone({ freq: 220, dur: 0.04, type: 'square', gain: 0.035 }),
  pick: () => tone({ freq: 520, to: 780, dur: 0.08, type: 'triangle' }),
  place: () => tone({ freq: 180, to: 120, dur: 0.1, type: 'sine', gain: 0.07 }),
  good: () => melody([[523, 70], [659, 70], [784, 110]], { type: 'triangle' }),
  bad: () => tone({ freq: 200, to: 70, dur: 0.3, type: 'sawtooth', gain: 0.05 }),
  win: () => melody([[523, 90], [659, 90], [784, 90], [1047, 220]], { type: 'triangle' }),
  lose: () => melody([[392, 130], [311, 130], [233, 300]], { type: 'sawtooth', gain: 0.045 }),
  bounce: () => tone({ freq: 440, dur: 0.035, type: 'square', gain: 0.04 }),
  explode: () => tone({ freq: 160, to: 40, dur: 0.35, type: 'sawtooth', gain: 0.06 }),
  tick: () => tone({ freq: 880, dur: 0.025, type: 'square', gain: 0.025 }),
} as const;

export type SfxName = keyof typeof sfx;

export const isMuted = (): boolean => muted;

export function setMuted(value: boolean): boolean {
  muted = value;
  prefs.set('muted', muted);
  if (muted && ctx) void ctx.suspend();
  return muted;
}
