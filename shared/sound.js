/**
 * Efek suara generatif lewat Web Audio API — tanpa satu pun file audio,
 * jadi repo tetap ringan dan tidak ada aset yang perlu di-load.
 *
 * AudioContext hanya dibuat setelah interaksi pertama pengguna, karena
 * browser memblokir audio yang dimulai tanpa gesture.
 */

import { prefs } from './storage.js';

let ctx = null;
let muted = prefs.get('muted', false);

function ensureCtx() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/**
 * Satu nada sederhana.
 * @param {object} o
 * @param {number} o.freq  frekuensi awal (Hz)
 * @param {number} o.to    frekuensi akhir, untuk efek naik/turun
 * @param {number} o.dur   durasi dalam detik
 * @param {OscillatorType} o.type
 * @param {number} o.gain  volume 0..1
 */
export function tone({ freq = 440, to = null, dur = 0.12, type = 'square', gain = 0.06 } = {}) {
  const ac = ensureCtx();
  if (!ac) return;

  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const now = ac.currentTime;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (to != null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + dur);

  // Attack-decay singkat supaya tidak ada "klik" di awal dan akhir nada.
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  osc.connect(amp).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

/** Memainkan urutan nada. Tiap entri: [freq, durasiMs] */
export function melody(notes, { type = 'square', gain = 0.06 } = {}) {
  let delay = 0;
  for (const [freq, ms] of notes) {
    setTimeout(() => tone({ freq, dur: ms / 1000, type, gain }), delay);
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
};

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = !!value;
  prefs.set('muted', muted);
  if (muted && ctx) ctx.suspend();
  return muted;
}

export function toggleMuted() {
  return setMuted(!muted);
}
