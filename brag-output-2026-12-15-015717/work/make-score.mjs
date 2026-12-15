// RED ORIGEN reel score — 30s, 120 BPM, D major. Pure JS synthesis -> 16-bit stereo WAV.
// Every event is placed on the beat grid counted from t=0 (beat = 0.5s).
import { writeFileSync } from "node:fs";

const SR = 44100;
const DUR = 30;
const N = SR * DUR;
const BEAT = 0.5;
const BAR = 2.0;

const L = new Float32Array(N), R = new Float32Array(N);      // dry bus
const sendL = new Float32Array(N), sendR = new Float32Array(N); // reverb send
const duckBus = { L: new Float32Array(N), R: new Float32Array(N) }; // pad+bass (ducked by kick)
const kickEnv = new Float32Array(N);

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };

function put(bus, i, v, pan = 0) {
  if (i < 0 || i >= N) return;
  const gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  bus.L[i] += v * gl * 1.414; bus.R[i] += v * gr * 1.414;
}
const DRY = { L, R }, SEND = { L: sendL, R: sendR };

// Biquad helper
function biquad(type, f, q) {
  const w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
  let b0, b1, b2, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
  else if (type === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
  else { b0 = a; b1 = 0; b2 = -a; } // bp
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x) => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
}

// Band-limited saw wavetable (8 harmonics) for warm pads
const TS = 4096, SAW = new Float32Array(TS);
for (let i = 0; i < TS; i++) { let s = 0; for (let h = 1; h <= 8; h++) s += Math.sin(2 * Math.PI * h * i / TS) / h; SAW[i] = s * 0.55; }
const saw = (ph) => SAW[((ph % 1) * TS) | 0];

// ---------- Instruments ----------
function kick(t0, amp = 0.9) {
  const s = Math.round(t0 * SR), len = Math.round(0.42 * SR); let ph = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR, f = 46 + 84 * Math.exp(-t * 28);
    ph += f / SR;
    const env = Math.exp(-t * 7.5) * (t < 0.003 ? t / 0.003 : 1);
    const click = k < 90 ? rnd() * 0.15 * (1 - k / 90) : 0;
    put(DRY, s + k, (Math.sin(2 * Math.PI * ph) * env * 0.6 + click * 1.4) * amp);
    if (s + k < N) kickEnv[s + k] = Math.max(kickEnv[s + k], Math.exp(-t * 9));
  }
}
function clap(t0, amp = 0.3) {
  const s = Math.round(t0 * SR), len = Math.round(0.22 * SR), bp = biquad("bp", 1500, 0.9);
  for (let k = 0; k < len; k++) {
    const t = k / SR;
    const bursts = (t < 0.01 ? 1 : 0) + (t > 0.012 && t < 0.02 ? 0.8 : 0) + (t > 0.024 ? Math.exp(-(t - 0.024) * 22) : 0);
    const v = bp(rnd()) * bursts * amp * 2.2;
    put(DRY, s + k, v, 0.05); put(SEND, s + k, v * 0.35);
  }
}
function hat(t0, open = false, amp = 0.07, pan = 0.25) {
  const s = Math.round(t0 * SR), dec = open ? 9 : 45, len = Math.round((open ? 0.28 : 0.06) * SR);
  const hp = biquad("hp", 7500, 0.7);
  for (let k = 0; k < len; k++) put(DRY, s + k, hp(rnd()) * Math.exp(-(k / SR) * dec) * amp, pan);
}
function bassNote(m, t0, dur, amp = 0.32) {
  const s = Math.round(t0 * SR), len = Math.round(dur * SR), f = mtof(m), lp = biquad("lp", 420, 0.8); let ph = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR; ph += f / SR;
    const env = Math.min(1, t / 0.005) * Math.min(1, (dur - t) / 0.04);
    const v = lp(Math.sin(2 * Math.PI * ph) * 0.6 + 0.55 * saw(ph)) * env * amp;
    put(duckBus, s + k, v);
  }
}
function padChord(notes, t0, dur, amp = 0.12) {
  const s = Math.round(t0 * SR), len = Math.round(dur * SR);
  notes.forEach((m, ni) => {
    const f = mtof(m), lp = biquad("lp", 2200, 0.6), lp2 = biquad("lp", 2200, 0.6);
    let p1 = ni * 0.13, p2 = ni * 0.37 + 0.2; const pan = (ni % 2 ? 0.35 : -0.35);
    for (let k = 0; k < len; k++) {
      const t = k / SR; p1 += f * 1.003 / SR; p2 += f * 0.997 / SR;
      const env = Math.min(1, t / 0.18) * Math.min(1, (dur - t) / 0.25);
      put(duckBus, s + k, lp(saw(p1)) * env * amp, pan);
      put(duckBus, s + k, lp2(saw(p2)) * env * amp, -pan);
    }
  });
}
function pluck(m, t0, amp = 0.11, pan = 0) {
  const s = Math.round(t0 * SR), len = Math.round(0.45 * SR), f = mtof(m), lp = biquad("lp", 3200, 0.7); let ph = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR; ph += f / SR;
    const env = Math.min(1, t / 0.002) * Math.exp(-t * 9);
    const v = lp(Math.sin(2 * Math.PI * ph) * 0.7 + saw(ph) * 0.35) * env * amp;
    put(DRY, s + k, v, pan); put(SEND, s + k, v * 0.5, pan);
  }
}
function bell(m, t0, amp = 0.16, pan = 0) {
  const s = Math.round(t0 * SR), len = Math.round(2.2 * SR), fc = mtof(m);
  for (let k = 0; k < len; k++) {
    const t = k / SR, I = 2.2 * Math.exp(-t * 4);
    const v = Math.sin(2 * Math.PI * fc * t + I * Math.sin(2 * Math.PI * fc * 2 * t)) * Math.exp(-t * 2.4) * Math.min(1, t / 0.003) * amp;
    put(DRY, s + k, v, pan); put(SEND, s + k, v * 0.6, pan);
  }
}
function pop(m, t0, amp = 0.09, pan = 0) { // tuned arrival blip
  const s = Math.round(t0 * SR), len = Math.round(0.22 * SR), f = mtof(m); let ph = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR; ph += f * (1 + 0.5 * Math.exp(-t * 90)) / SR;
    const v = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 18) * Math.min(1, t / 0.002) * amp;
    put(DRY, s + k, v, pan); put(SEND, s + k, v * 0.55, pan);
  }
}
function tap(t0, amp = 0.1) { // soft UI click
  const s = Math.round(t0 * SR), len = Math.round(0.05 * SR), bp = biquad("bp", 2600, 1.4);
  for (let k = 0; k < len; k++) {
    const t = k / SR;
    const v = (bp(rnd()) * 1.6 + Math.sin(2 * Math.PI * 1760 * t) * 0.5) * Math.exp(-t * 110) * amp;
    put(DRY, s + k, v, -0.1); put(SEND, s + k, v * 0.3);
  }
}
function whoosh(tEnd, dur = 0.6, amp = 0.1) { // filtered noise swell into a cut
  const s = Math.round((tEnd - dur) * SR), len = Math.round((dur + 0.08) * SR);
  let bpL = null;
  for (let k = 0; k < len; k++) {
    const t = k / SR, x = Math.min(1, t / dur);
    if (k % 64 === 0) bpL = biquad("bp", 350 + 2600 * x * x, 0.8);
    const env = t < dur ? Math.pow(x, 2.2) : Math.exp(-(t - dur) * 60);
    const v = bpL(rnd()) * env * amp * 2;
    put(DRY, s + k, v, (x - 0.5) * 0.6); put(SEND, s + k, v * 0.4);
  }
}
function subDrop(t0, amp = 0.5) {
  const s = Math.round(t0 * SR), len = Math.round(1.0 * SR); let ph = 0;
  for (let k = 0; k < len; k++) {
    const t = k / SR; ph += (34 + 40 * Math.exp(-t * 6)) / SR;
    put(DRY, s + k, Math.sin(2 * Math.PI * ph) * Math.exp(-t * 3.2) * Math.min(1, t / 0.004) * amp * 0.55);
  }
}

// ---------- Arrangement ----------
const PROG = [
  { pad: [50, 54, 57, 61], bass: 38 }, // Dmaj7
  { pad: [50, 54, 57, 59], bass: 35 }, // Bm7
  { pad: [50, 54, 55, 59], bass: 31 }, // Gmaj7
  { pad: [49, 52, 57, 61], bass: 33 }, // A
];
const BASS_PAT = [0, 0, 12, 0, 0, 0, 12, 7];
const ARP_PAT = [0, 1, 2, 3, 2, 1, 2, 3];
const FINAL_BAR = 13; // 26.0s

for (let bar = 0; bar < FINAL_BAR; bar++) {
  const t0 = bar * BAR, ch = PROG[bar % 4];
  padChord(ch.pad, t0, BAR + 0.05);
  for (let e = 0; e < 8; e++) {
    const t = t0 + e * BEAT / 2;
    const lastBeatBreak = bar === FINAL_BAR - 1 && e >= 6; // break before the logo
    if (!lastBeatBreak) bassNote(ch.bass + BASS_PAT[e], t, BEAT / 2 - 0.02);
    const arpAmp = bar >= 9 ? 0.14 : (bar < 2 ? 0.13 : 0.17);
    if (!lastBeatBreak) pluck(ch.pad[ARP_PAT[e]] + 24, t, arpAmp, e % 2 ? 0.3 : -0.3);
    if (bar >= 2 && e % 2 === 1 && !lastBeatBreak) hat(t, bar >= 5 && bar < 9 && e === 7, bar >= 9 ? 0.075 : 0.095);
  }
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * BEAT;
    if (!(bar === FINAL_BAR - 1 && b === 3)) kick(t, bar < 2 ? 0.75 : 0.88);
    if (bar >= 2 && (b === 1 || b === 3) && !(bar === FINAL_BAR - 1 && b === 3)) clap(t);
  }
}
// Final: Dmaj9 hit + bells + sustained pad (26.0 -> 30.0)
kick(26.0, 0.95); subDrop(26.0, 0.45);
padChord([50, 54, 57, 61, 64], 26.0, 4.0, 0.085);
bassNote(38, 26.0, 2.5, 0.3);
bell(74, 26.0, 0.14, -0.2); bell(81, 26.0, 0.1, 0.2);
bell(78, 27.5, 0.12, 0.15); bell(86, 28.0, 0.08, -0.15);
pluck(74, 27.0, 0.07, -0.25); pluck(78, 27.25, 0.06, 0.25); pluck(81, 27.5, 0.06, -0.25);
// Opening impact at frame 0
subDrop(0.0, 0.42); bell(74, 0.0, 0.07, 0);

// ---------- Scene SFX (aligned to the visual timeline) ----------
[4.0, 10.0, 18.0, 26.0].forEach((c) => whoosh(c, 0.55, c === 26.0 ? 0.13 : 0.09));
whoosh(0.5, 0.3, 0.05);                        // hook accent line
[[5.0, 81], [5.5, 85], [6.0, 88]].forEach(([t, m]) => pop(m, t, 0.08));          // 3 profesionales
[[10.5, 74], [12.5, 79], [14.5, 81]].forEach(([t, m]) => pop(m, t, 0.08));       // 3 pasos
tap(11.5); pop(86, 11.62, 0.05);              // selector -> check
tap(13.5); pop(88, 13.62, 0.05);              // copiar alias -> check
pop(85, 15.4, 0.045);                         // en videollamada
[[18.5, 78], [20.0, 83], [21.5, 85]].forEach(([t, m]) => pop(m, t, 0.07));       // FAQ abre
tap(27.5, 0.12);                              // CTA

// ---------- Mix ----------
// duck pad+bass under the kick
for (let i = 0; i < N; i++) { const g = 1 - 0.38 * kickEnv[i]; L[i] += duckBus.L[i] * g; R[i] += duckBus.R[i] * g; }
// Schroeder reverb on the send bus
function reverb(inp, offs) {
  const out = new Float32Array(N);
  const combs = [1557, 1617, 1491, 1422].map((d) => ({ d: d + offs, buf: new Float32Array(d + offs), i: 0, lp: 0 }));
  const aps = [225, 556].map((d) => ({ d, buf: new Float32Array(d), i: 0 }));
  for (let n = 0; n < N; n++) {
    let s = 0;
    for (const c of combs) { const y = c.buf[c.i]; c.lp = y * 0.8 + c.lp * 0.2; c.buf[c.i] = inp[n] + c.lp * 0.8; c.i = (c.i + 1) % c.d; s += y; }
    s *= 0.25;
    for (const a of aps) { const b = a.buf[a.i]; const y = -s + b; a.buf[a.i] = s + b * 0.5; a.i = (a.i + 1) % a.d; s = y; }
    out[n] = s;
  }
  return out;
}
const rvL = reverb(sendL, 0), rvR = reverb(sendR, 23);
for (let i = 0; i < N; i++) { L[i] += rvL[i] * 0.5; R[i] += rvR[i] * 0.5; }
// gentle bus glue + fades
const fadeIn = Math.round(0.004 * SR), fadeStart = Math.round(28.8 * SR);
let peak = 0;
for (let i = 0; i < N; i++) {
  let g = 1;
  if (i < fadeIn) g = i / fadeIn;
  if (i > fadeStart) g = Math.pow(1 - (i - fadeStart) / (N - fadeStart), 1.6);
  L[i] = Math.tanh(L[i] * 0.62) * g; R[i] = Math.tanh(R[i] * 0.62) * g;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.89 / peak;

// ---------- Write WAV ----------
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), 46 + i * 4);
}
const outPath = process.argv[2];
writeFileSync(outPath, buf);
console.log("wrote", outPath, "peak", peak.toFixed(3));
