// Wszystkie dźwięki syntezowane w WebAudio, bez plików.

let ctx: AudioContext | null = null;
let master: GainNode;
let musicGain: GainNode;
let noiseBuf: AudioBuffer;
let muted = false;

export function initAudio(): void {
  if (ctx) {
    void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.1;
  musicGain.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  nextNote = ctx.currentTime + 0.1;
  setInterval(scheduleMusic, 120);
}

export function toggleMute(): boolean {
  muted = !muted;
  if (ctx) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0, out?: AudioNode): void {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out ?? master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(freq0: number, freq1: number, q: number, dur: number, vol: number, delay = 0, type: BiquadFilterType = 'bandpass'): void {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq0, t);
  f.frequency.exponentialRampToValueAtTime(freq1, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

export const sfx = {
  beep(i = 0) { tone('square', 1250, 1250, 0.08, 0.13, i * 0.1); },
  cash() {
    noise(5000, 7000, 1, 0.08, 0.2);
    [1318, 1760, 2637].forEach((f, i) => tone('triangle', f, f, 0.3, 0.2, 0.05 + i * 0.05));
  },
  bell() {
    tone('sine', 1568, 1568, 0.5, 0.12);
    tone('sine', 1244, 1244, 0.6, 0.12, 0.16);
  },
  step() { noise(300, 120, 1, 0.05, 0.05, 0, 'lowpass'); },
  click() { tone('square', 620, 880, 0.05, 0.08); },
  bad() {
    tone('sawtooth', 220, 150, 0.22, 0.16);
    tone('sawtooth', 165, 90, 0.4, 0.16, 0.2);
  },
  good() { [784, 988, 1175, 1568].forEach((f, i) => tone('square', f, f, 0.12, 0.08, i * 0.07)); },
  fart(power = 1) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const dur = 0.22 + Math.random() * 0.45 * power;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const f = 70 + Math.random() * 60;
    o.frequency.setValueAtTime(f * 1.3, t);
    for (let k = 0; k < 8; k++) o.frequency.linearRampToValueAtTime(f * (0.7 + Math.random() * 0.8), t + (dur * (k + 1)) / 8);
    // terkotanie
    const trem = ctx.createOscillator();
    trem.type = 'square';
    trem.frequency.setValueAtTime(34 + Math.random() * 14, t);
    trem.frequency.linearRampToValueAtTime(18, t + dur);
    const tg = ctx.createGain();
    tg.gain.value = 0.5;
    const am = ctx.createGain();
    am.gain.value = 0.5;
    trem.connect(tg).connect(am.gain);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 750;
    lp.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4 * Math.min(1.3, power), t + 0.02);
    g.gain.setValueAtTime(0.4 * Math.min(1.3, power), t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(am).connect(lp).connect(g).connect(master);
    o.start(t);
    trem.start(t);
    o.stop(t + dur + 0.02);
    trem.stop(t + dur + 0.02);
  },
  gurgle() {
    const n = 7 + Math.floor(Math.random() * 6);
    let d = 0;
    for (let i = 0; i < n; i++) {
      const f = 85 + Math.random() * 130;
      tone('sine', f, f * (0.5 + Math.random() * 1.3), 0.11, 0.42, d);
      d += 0.045 + Math.random() * 0.075;
    }
  },
  piddle() { for (let i = 0; i < 10; i++) noise(2400 + Math.random() * 1500, 1200, 4, 0.09, 0.14, i * 0.07); },
  flush() {
    noise(900, 260, 0.8, 1.5, 0.3);
    tone('sine', 300, 70, 1.3, 0.08);
  },
  door() {
    noise(420, 160, 2, 0.14, 0.3);
    tone('triangle', 160, 90, 0.12, 0.2);
  },
  boom() {
    noise(1800, 50, 0.4, 1.9, 1, 0, 'lowpass');
    tone('sine', 130, 26, 1.5, 0.8);
    for (let i = 0; i < 5; i++) setTimeout(() => sfx.fart(1.6), 250 + i * 230);
  },
  fanfare() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone('square', f, f, i === 5 ? 0.6 : 0.16, 0.1, i * 0.13)); },
  voice(pitch: number) {
    const f = pitch * (0.85 + Math.random() * 0.4);
    tone('square', f, f * 0.92, 0.055, 0.055);
  },
};

// ---------- mała sklepowa polka ----------

const N = (s: number) => 440 * 2 ** ((s - 69) / 12);
const CHORDS = [48, 48, 53, 55, 48, 45, 50, 55];
const LEAD = [
  72, 0, 76, 79, 76, 0, 72, 0, 74, 76, 74, 72, 67, 0, 0, 0, 69, 0, 72, 77, 76, 0, 74, 0, 71, 74, 79, 77, 74, 0, 0, 0,
  72, 0, 76, 79, 84, 0, 79, 0, 81, 79, 76, 72, 69, 0, 0, 0, 74, 0, 77, 81, 79, 77, 76, 74, 71, 0, 74, 0, 72, 0, 0, 0,
];
let nextNote = 0;
let idx = 0;
function scheduleMusic(): void {
  if (!ctx || ctx.state !== 'running') return;
  if (nextNote < ctx.currentTime) nextNote = ctx.currentTime + 0.05;
  const len = 0.145;
  while (nextNote < ctx.currentTime + 0.3) {
    const delay = nextNote - ctx.currentTime;
    const root = CHORDS[Math.floor(idx / 8) % CHORDS.length];
    if (idx % 4 === 0) tone('triangle', N(root - (idx % 8 ? 5 : 0)), N(root - (idx % 8 ? 5 : 0)), 0.2, 0.9, delay, musicGain);
    if (idx % 4 === 2) for (const k of [12, 16, 19]) tone('square', N(root + k), N(root + k), 0.07, 0.16, delay, musicGain);
    const m = LEAD[idx % LEAD.length];
    if (m) tone('square', N(m), N(m), 0.16, 0.3, delay, musicGain);
    nextNote += len;
    idx++;
  }
}
