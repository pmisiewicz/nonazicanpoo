// Efekty są syntezowane w WebAudio, z pliku leci tylko muzyka.
import augustin from './music/augustin.mp3';
import billedler from './music/billedler.mp3';
import hackbrett from './music/hackbrett.mp3';
import holzhacker from './music/holzhacker.mp3';
import lungauer from './music/lungauer.mp3';
import schuhplattler from './music/schuhplattler.mp3';
import weinschuetz from './music/weinschuetz.mp3';

/** Jeden utwór na dzień; opisy i źródła w CREDITS.md. */
const TRACKS = [schuhplattler, lungauer, augustin, hackbrett, weinschuetz, billedler, holzhacker];

let ctx: AudioContext | null = null;
let master: GainNode;
let musicGain: GainNode;
let noiseBuf: AudioBuffer;
let muted = false;
let paused = false;

export function pauseAudio(on: boolean): void {
  paused = on;
  if (on) void ctx?.suspend();
  else void ctx?.resume();
}

export function initAudio(): void {
  if (ctx) {
    if (!paused) void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.3;
  musicGain.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  void ctx.resume();
  void playTrack(track);
  // zablokowany telefon albo inna karta = cisza
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) void ctx!.suspend();
    else if (!paused) void ctx!.resume();
  });
}

export function toggleMute(): boolean {
  muted = !muted;
  if (ctx) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0): void {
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
  o.connect(g).connect(master);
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
  tick() { tone('square', 1900, 1500, 0.03, 0.1); },
  slap() {
    noise(2600, 500, 0.7, 0.12, 0.5);
    tone('sine', 240, 80, 0.12, 0.4);
  },
  crash() {
    for (let i = 0; i < 6; i++) tone('triangle', 2200 + Math.random() * 2600, 1500, 0.14, 0.09, i * 0.03);
    noise(5200, 2400, 0.8, 0.25, 0.25);
  },
  catch() { tone('square', 660, 1320, 0.09, 0.1); },
  tiptoe() { tone('triangle', 330 + Math.random() * 60, 250, 0.05, 0.07); },
  bark() { for (const d of [0, 0.17]) tone('sawtooth', 520, 190, 0.1, 0.22, d); },
  grumble() {
    const n = 3 + Math.floor(Math.random() * 3);
    const f = 130 + Math.random() * 110;
    for (let i = 0; i < n; i++) tone('triangle', f * (0.85 + Math.random() * 0.4), f * 0.8, 0.09, 0.13, i * 0.1);
  },
  squeak() { tone('sine', 900, 1700, 0.16, 0.12); tone('sine', 1500, 1100, 0.12, 0.08, 0.17); },
  megaFart() {
    noise(700, 60, 0.5, 1.5, 0.8, 0, 'lowpass');
    tone('sine', 95, 32, 1.3, 0.7);
    for (let i = 0; i < 7; i++) setTimeout(() => sfx.fart(2), i * 170);
  },
  /** Trafienie w serii: im bliżej końca, tym wyżej. */
  combo(k: number) {
    const f = 392 * 2 ** (k * 1.5);
    tone('square', f, f * 1.25, 0.09, 0.14);
    tone('sine', 190, 70, 0.1, 0.45);
    noise(1800, 700, 0.9, 0.06, 0.25);
    if (k >= 1) [1, 1.25, 1.5, 2].forEach((m, i) => tone('square', 784 * m, 784 * m, 0.13, 0.1, 0.06 + i * 0.06));
  },
  growl() {
    for (let i = 0; i < 9; i++) tone('sawtooth', 88 + Math.random() * 26, 70, 0.1, 0.2, i * 0.075);
    noise(420, 260, 1.2, 0.7, 0.14);
  },
  power() { tone('sawtooth', 380, 28, 0.8, 0.25); },
  engine() {
    for (let i = 0; i < 14; i++) tone('sawtooth', 48 + (i % 2) * 9, 40, 0.13, 0.22, i * 0.11);
    noise(160, 90, 0.7, 1.6, 0.4, 0, 'lowpass');
  },
  shot() {
    noise(900, 90, 0.6, 0.35, 0.6, 0, 'lowpass');
    tone('sine', 160, 45, 0.3, 0.5);
  },
  fanfare() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone('square', f, f, i === 5 ? 0.6 : 0.16, 0.1, i * 0.13)); },
  voice(pitch: number) {
    const f = pitch * (0.85 + Math.random() * 0.4);
    tone('square', f, f * 0.92, 0.055, 0.055);
  },
};

// ---------- muzyka ----------
// Nagrania z lat 1904-1924 w domenie publicznej; plik wczytuje się dopiero w swoim dniu.

let track = 0;
let playing = -1;
let source: AudioBufferSourceNode | null = null;

export async function playTrack(n: number): Promise<void> {
  track = n % TRACKS.length;
  const want = track;
  if (!ctx || playing === want) return;
  playing = want;
  try {
    const res = await fetch(TRACKS[want]);
    const buf = await ctx.decodeAudioData(await res.arrayBuffer());
    if (track !== want) return; // w międzyczasie zmienił się dzień
    source?.stop();
    source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    source.connect(musicGain);
    source.start();
  } catch (e) {
    if (playing === want) playing = -1;
    console.warn('Muzyka się nie wczytała, gramy bez niej.', e);
  }
}
/** Tempo muzyki: finał i tryb bez końca lekko przyspieszają. */
export function musicRate(r: number): void {
  if (source) source.playbackRate.value = r;
}
