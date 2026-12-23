import { drawFx } from './art';
import { sfx } from './audio';
import { T } from './i18n';
import { textCanvas, wrapText, type TextOpts } from './pixels';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const INK = '#4a2545';

export interface Choice {
  label: string;
  tone: 'yes' | 'no' | 'ask';
}

export class UI {
  private scale = 3;
  private typing: { full: string; n: number; pitch: number; done: () => void } | null = null;
  private pending: { left: number; total: number; resolve: (i: number) => void; armed: number } | null = null;
  private readonly bubble = $('bubble');
  private readonly text = $('text');
  private readonly bar = $('patience');
  onTalk: (talking: boolean) => void = () => {};

  constructor() {
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        const b = document.querySelector<HTMLButtonElement>('#overlay:not([hidden]) .btn');
        if (b) {
          e.preventDefault();
          b.click();
        } else this.skip();
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 3) document.querySelectorAll<HTMLButtonElement>('#choices .btn')[n - 1]?.click();
    });
    $('view').addEventListener('click', () => this.skip());
  }

  private resize(): void {
    const w = innerWidth;
    const h = innerHeight;
    // telefony mają gęste ekrany, więc tam wolno skalować co pół piksela
    const s = w < h ? Math.floor((w / 245) * 2) / 2 : h < 500 ? Math.floor((h / 250) * 2) / 2 : Math.floor(Math.min(w / 370, h / 270));
    this.scale = Math.max(1, Math.min(3, s));
    document.documentElement.style.setProperty('--s', `${this.scale}px`);
  }
  /** Kopia obrazka jako element interfejsu. */
  img(src: HTMLCanvasElement, k = 1): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    c.getContext('2d')!.drawImage(src, 0, 0);
    c.className = 'px';
    // rozmiar w "pikselach" interfejsu, więc skaluje się razem z oknem
    c.style.width = `calc(var(--s) * ${c.width * k})`;
    c.style.height = `calc(var(--s) * ${c.height * k})`;
    return c;
  }
  label(text: string, o: TextOpts = {}, k = 1): HTMLCanvasElement {
    // podwójna gęstość: nadal pikselowe, ale czytelne
    const size = (o.size ?? 11) * 2;
    const opts: TextOpts = { color: INK, outline: null, pad: 3, ...o, size, maxW: o.maxW && o.maxW * 2 };
    const c = this.img(textCanvas(text, opts), k / 2);
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', text);
    return c;
  }
  /** Wąski ekran: skrócone napisy na górnym pasku. */
  private get compact(): boolean {
    return innerWidth / this.scale < 330;
  }
  maxText(cap = 300): number {
    return Math.min(cap, innerWidth / this.scale - 34);
  }

  // ---------- dymek ----------
  say(who: string, line: string, pitch: number, me = false): Promise<void> {
    this.typing?.done();
    this.bubble.hidden = false;
    this.bubble.classList.toggle('me', me);
    this.bar.style.visibility = 'hidden';
    $('who').replaceChildren(this.label(who, { size: 10, color: me ? '#2f8f82' : '#d8487a' }));
    const full = wrapText(line, 24, this.maxText() * 2).join('\n');
    const probe = this.label(full, { size: 12 });
    this.text.style.width = probe.style.width;
    this.text.style.height = probe.style.height;
    this.text.setAttribute('aria-label', line);
    this.text.replaceChildren();
    this.onTalk(!me);
    return new Promise((r) => {
      this.typing = {
        full,
        n: 0,
        pitch,
        done: () => {
          this.typing = null;
          this.text.replaceChildren(this.label(full, { size: 12 }));
          this.onTalk(false);
          r();
        },
      };
    });
  }
  skip(): void {
    this.typing?.done();
  }
  hideBubble(): void {
    this.typing?.done();
    this.bubble.hidden = true;
  }

  // ---------- wybory ----------
  /** Zwraca indeks wyboru albo -1, gdy klientowi skończy się cierpliwość. */
  choose(options: Choice[], patience: number): Promise<number> {
    this.bar.style.visibility = 'visible';
    return new Promise((resolve) => {
      this.pending = { left: patience, total: patience, armed: 0.3, resolve };
      $('choices').replaceChildren(
        ...options.map((o, i) => {
          const b = this.button(o.label, () => {
            // krótka blokada, żeby nie wpuścić nikogo przypadkowym dwuklikiem
            if (this.pending && this.pending.armed <= 0) this.settle(i);
          }, o.tone);
          const key = this.label(String(i + 1), { size: 11, color: '#b0708f' });
          key.classList.add('key');
          b.prepend(key);
          return b;
        }),
      );
    });
  }
  private settle(i: number): void {
    const p = this.pending;
    this.pending = null;
    $('choices').replaceChildren();
    this.bar.style.visibility = 'hidden';
    p?.resolve(i);
  }
  button(text: string, onClick: () => void, tone = 'yes'): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn ${tone}`;
    b.setAttribute('aria-label', text);
    b.append(this.label(text, { size: 12 }));
    b.onclick = () => {
      sfx.click();
      onClick();
    };
    return b;
  }

  // ---------- HUD ----------
  hud(day: number, stars: number, money: number): void {
    $('hud').hidden = false;
    $('day').replaceChildren(this.label(T.dayOf(day)));
    $('stars').replaceChildren(
      ...[0, 1, 2].map((i) => {
        const c = this.img(drawFx('star'));
        c.classList.toggle('off', i >= stars);
        return c;
      }),
    );
    $('money').replaceChildren(this.label(this.compact ? T.money(money) : T.takings(T.money(money))));
  }
  mute(m: boolean): void {
    const text = this.compact ? '♪' : m ? T.soundOff : T.soundOn;
    $('mute').replaceChildren(this.label(text, { size: this.compact ? 13 : 10, color: m ? '#cbb3c4' : INK }));
    $('mute').setAttribute('aria-label', m ? T.unmute : T.mute);
  }

  // ---------- plansze ----------
  card(parts: HTMLElement[], button: string, cls = '', extra?: HTMLElement): Promise<void> {
    const o = $('overlay');
    this.hideBubble();
    return new Promise((r) => {
      const c = document.createElement('div');
      c.className = 'card';
      c.append(
        ...parts,
        this.button(button, () => {
          o.hidden = true;
          o.replaceChildren();
          r();
        }),
        ...(extra ? [extra] : []),
      );
      o.className = cls;
      o.replaceChildren(c);
      o.hidden = false;
    });
  }
  row(...els: HTMLElement[]): HTMLElement {
    const d = document.createElement('div');
    d.className = 'row';
    d.append(...els);
    return d;
  }

  reset(): void {
    this.typing = null;
    this.pending = null;
    $('choices').replaceChildren();
    this.bubble.hidden = true;
  }

  update(dt: number): void {
    const t = this.typing;
    if (t) {
      const before = Math.floor(t.n);
      t.n += dt * 42;
      const now = Math.floor(t.n);
      if (now >= t.full.length) t.done();
      else if (now > before) {
        this.text.replaceChildren(this.label(t.full.slice(0, now), { size: 12 }));
        if (now % 2 === 0 && /\S/.test(t.full[now])) sfx.voice(t.pitch);
      }
    }
    const p = this.pending;
    if (p) {
      p.armed -= dt;
      p.left -= dt;
      const k = Math.max(0, p.left / p.total);
      (this.bar.firstElementChild as HTMLElement).style.width = `${k * 100}%`;
      this.bar.classList.toggle('low', k < 0.3);
      if (p.left <= 0) this.settle(-1);
    }
  }
}
