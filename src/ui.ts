import { drawFx } from './art';
import { sfx } from './audio';
import { T } from './i18n';
import { textCanvas, wrapText, type TextOpts } from './pixels';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const INK = '#4a2545';

export interface Choice {
  label: string;
  tone: 'yes' | 'no' | 'ask' | 'fee';
}

export interface Target {
  /** Gdzie jest cel w pikselach okna; null = niewidoczny. */
  at: () => { x: number; y: number } | null;
  /** Bok pola w pikselach interfejsu. */
  size: number;
  label: string;
  /** Bez obwódki: gracz sam musi zauważyć cel. */
  ghost?: boolean;
  /** Seria kliknięć: postęp 0..1 po trafieniu. Każde trafienie słychać i widać. */
  progress?: () => number;
  onHit: () => void;
}

export class UI {
  private scale = 3;
  private lastMute: boolean | null = null;
  private lastHud: [string, number, number, number | null] | null = null;
  private typing: { full: string; n: number; pitch: number; done: () => void } | null = null;
  private pending: { left: number; total: number; resolve: (i: number) => void; armed: number } | null = null;
  paused = false;
  private shownAt = 0;
  /** Świeża plansza ignoruje rozpędzone kliknięcia. */
  get cardReady(): boolean {
    return performance.now() - this.shownAt > 280;
  }
  private targets = new Map<HTMLButtonElement, Target>();
  private chaos: { t: number } | null = null;
  private timing: { t: number; speed: number; lo: number; hi: number; done: (ok: boolean) => void } | null = null;
  private readonly bubble = $('bubble');
  private readonly text = $('text');
  private readonly bar = $('patience');
  onTalk: (talking: boolean) => void = () => {};

  constructor() {
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('keydown', (e) => {
      if (e.repeat || this.paused) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        // zaznaczony Tabem przycisk na planszy obsłuży sama przeglądarka
        if (document.activeElement?.closest('#overlay button, #overlay a')) return;
        const b = document.querySelector<HTMLButtonElement>('#overlay:not([hidden]) .btn');
        if (b) {
          e.preventDefault();
          b.click();
          return;
        }
        const hot = document.querySelector<HTMLButtonElement>('#targets .hit:not(.ghost), #timing:not([hidden]) .btn');
        if (hot) {
          e.preventDefault();
          hot.click();
        } else this.skip();
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 4) document.querySelector<HTMLButtonElement>(`#choices .btn[data-n="${n}"]`)?.click();
    });
    $('view').addEventListener('click', () => this.skip());
    const light = (e: PointerEvent) => {
      $('dark').style.setProperty('--mx', `${e.clientX}px`);
      $('dark').style.setProperty('--my', `${e.clientY}px`);
    };
    addEventListener('pointermove', light);
    addEventListener('pointerdown', light);
  }

  private resize(): void {
    const w = innerWidth;
    const h = innerHeight;
    // telefony mają gęste ekrany, więc tam wolno skalować co pół piksela
    const s = w < h ? Math.floor((w / 245) * 2) / 2 : h < 500 ? Math.floor((h / 250) * 2) / 2 : Math.floor(Math.min(w / 370, h / 270));
    this.scale = Math.max(1, Math.min(3, s));
    document.documentElement.style.setProperty('--s', `${this.scale}px`);
    // po obróceniu telefonu zmienia się miejsce na napisy u góry
    document.querySelectorAll<HTMLElement>('#overlay:not([hidden]) > .card, #paused:not([hidden]) > .card').forEach((c) => this.fitCard(c));
    if (this.lastMute !== null) this.mute(this.lastMute);
    if (this.lastHud && !$('hud').hidden) this.hud(...this.lastHud);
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
  choose(options: Choice[], patience: number, chaos = false): Promise<number> {
    this.chaos = chaos ? { t: 0 } : null;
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
          b.dataset.n = String(i + 1); // przyciski mogą zamieniać się miejscami
          b.prepend(key);
          return b;
        }),
      );
    });
  }
  private settle(i: number): void {
    const p = this.pending;
    this.pending = null;
    this.chaos = null;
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

  // ---------- akcje ----------
  /** Pole do klikania przyklejone do punktu sceny. Zwraca funkcję usuwającą. */
  target(t: Target): () => void {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = t.ghost ? 'hit ghost' : 'hit';
    b.setAttribute('aria-label', t.label);
    b.style.width = b.style.height = `max(52px, calc(var(--s) * ${t.size}))`;
    if (!t.ghost) b.append(this.label(t.label, { size: 10, color: '#ffffff', outline: INK }));
    const hit = () => {
      t.onHit();
      if (t.progress) this.feedback(b, t.progress());
    };
    b.onpointerdown = (e) => {
      e.preventDefault();
      hit();
    };
    // klawiatura: click bez wcześniejszego wskaźnika
    b.onclick = (e) => {
      if (e.detail === 0) hit();
    };
    this.targets.set(b, t);
    $('targets').append(b);
    this.place(b, t);
    return () => {
      this.targets.delete(b);
      b.remove();
    };
  }
  /** Dźwięk rosnący z postępem, podskok przycisku, pierścień i iskry. */
  private feedback(b: HTMLElement, k: number): void {
    sfx.combo(k);
    navigator.vibrate?.(18);
    b.style.setProperty('--p', `${k * 100}%`);
    b.classList.remove('bump');
    void b.offsetWidth; // restart animacji przy szybkim klikaniu
    b.classList.add('bump');
    const r = b.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6 + Math.random() * 0.12) * Math.PI * 2;
      const d = document.createElement('div');
      d.className = 'spark';
      d.style.left = `${r.left + r.width / 2 + Math.cos(a) * r.width * 0.45}px`;
      d.style.top = `${r.top + r.height / 2 + Math.sin(a) * r.height * 0.45}px`;
      d.style.setProperty('--dx', `${Math.cos(a) * 26 * this.scale}px`);
      d.style.setProperty('--dy', `${Math.sin(a) * 26 * this.scale}px`);
      d.append(this.img(drawFx('star'), 0.8));
      d.onanimationend = () => d.remove();
      document.body.append(d);
    }
  }
  private place(b: HTMLElement, t: Target): void {
    const p = t.at();
    b.hidden = !p;
    if (p) b.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -50%)`;
  }
  /** Pasek akcji nad ladą; null chowa. */
  meter(text: string | null, k = 0): void {
    const m = $('meter');
    m.hidden = text === null;
    if (text === null) {
      m.dataset.t = '';
      return;
    }
    if (m.dataset.t !== text) {
      m.dataset.t = text;
      $('meter-text').replaceChildren(this.label(text, { size: 12, align: 'center', maxW: this.maxText(280) }));
    }
    $('meter-bar').style.width = `${Math.max(0, Math.min(1, k)) * 100}%`;
  }
  /** Zatrzymaj wskaźnik na zielonym polu. */
  timingBar(button: string, speed: number, width: number): Promise<boolean> {
    const lo = 0.2 + Math.random() * (0.6 - width);
    $('timing').hidden = false;
    $('timing-zone').style.left = `${lo * 100}%`;
    $('timing-zone').style.width = `${width * 100}%`;
    return new Promise((r) => {
      const done = (ok: boolean) => {
        this.timing = null;
        $('timing').hidden = true;
        r(ok);
      };
      this.timing = { t: 0, speed, lo, hi: lo + width, done };
      $('timing-btn').replaceChildren(
        this.button(button, () => {
          const x = this.marker();
          if (this.timing) done(x >= this.timing.lo && x <= this.timing.hi);
        }, 'no'),
      );
    });
  }
  private marker(): number {
    return this.timing ? (1 - Math.cos(this.timing.t * this.timing.speed)) / 2 : 0;
  }
  dark(on: boolean): void {
    $('dark').hidden = !on;
  }
  eyes(p: { x: number; y: number } | null): void {
    $('eyes').hidden = !p;
    if (p) $('eyes').style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
  }
  /** Błysk wybuchu. */
  flash(): void {
    const d = document.createElement('div');
    d.className = 'flash';
    d.onanimationend = () => d.remove();
    document.body.append(d);
  }
  splat(): void {
    const d = document.createElement('div');
    d.className = 'splat';
    d.style.left = `${15 + Math.random() * 70}%`;
    d.style.top = `${15 + Math.random() * 55}%`;
    d.append(this.img(drawFx('roll'), 5));
    d.onanimationend = () => d.remove();
    document.body.append(d);
  }

  // ---------- HUD ----------
  /** pressure: 0..1 albo null, gdy pasek niepotrzebny. */
  hud(day: string, stars: number, money: number, pressure: number | null): void {
    this.lastHud = [day, stars, money, pressure];
    $('hud').hidden = false;
    // na telefonie przy czterocyfrowym utargu liczy się każdy piksel
    $('day').replaceChildren(this.label(this.compact && money > 999 ? day.replace(/^.* (?=\d\/)/, '') : day));
    $('pressure').hidden = pressure === null;
    if (pressure !== null) {
      $('pressure-icon').replaceChildren(...(this.compact ? [] : [this.label(T.pressure, { size: 9 })]), this.img(drawFx('poo'), 0.8));
      $('pressure-bar').style.width = `${Math.round(pressure * 100)}%`;
      $('pressure').classList.toggle('high', pressure > 0.65);
      $('pressure').setAttribute('aria-label', `${T.pressure}: ${Math.round(pressure * 100)}%`);
    }
    $('stars').replaceChildren(
      ...[0, 1, 2].map((i) => {
        const c = this.img(drawFx('star'));
        c.classList.toggle('off', i >= stars);
        return c;
      }),
    );
    $('money').replaceChildren(this.label(this.compact ? T.money(money) : T.takings(T.money(money))));
  }
  noHud(): void {
    $('hud').hidden = true;
  }
  mute(m: boolean): void {
    this.lastMute = m;
    const text = this.compact ? '♪' : m ? T.soundOff : T.soundOn;
    $('mute').replaceChildren(this.label(text, { size: this.compact ? 13 : 10, color: m ? '#cbb3c4' : INK }));
    $('mute').setAttribute('aria-label', m ? T.unmute : T.mute);
    $('pause').replaceChildren(this.label(this.compact ? 'II' : T.pauseBtn, { size: this.compact ? 12 : 10 }));
    $('pause').setAttribute('aria-label', T.pauseBtn);
  }

  // ---------- plansze ----------
  async card(parts: HTMLElement[], button: string, cls = '', extra?: HTMLElement): Promise<void> {
    await this.menu(parts, [{ label: button, tone: 'yes' }], cls, extra);
  }
  /** Klient czeka na decyzję. */
  get waiting(): boolean {
    return !!this.pending && !this.chaos;
  }
  /** Zmniejsza planszę, aż zmieści się na ekranie w całości. */
  private fitCard(c: HTMLElement): void {
    const box = c.parentElement!;
    const pad = 10; // ramka, cień i odrobina powietrza
    let s = this.scale;
    c.classList.remove('tight');
    c.style.removeProperty('--s');
    while (s > 0.5 && (c.offsetHeight + pad > box.clientHeight || c.offsetWidth + pad > box.clientWidth)) {
      s -= 0.125;
      c.classList.add('tight');
      c.style.setProperty('--s', `${s}px`);
    }
  }
  /** W trakcie rozgrywki, czyli bez otwartej planszy. */
  get playing(): boolean {
    return !!$('overlay').hidden;
  }
  setPaused(on: boolean, resume: () => void): void {
    this.paused = on;
    const p = $('paused');
    p.hidden = !on;
    p.replaceChildren();
    if (!on) return;
    const c = document.createElement('div');
    c.className = 'card';
    const go = this.button(T.unpause, resume);
    c.append(
      this.label(T.paused, { size: 18, color: '#d8487a' }),
      this.label(T.pausedText, { size: 11, align: 'center', maxW: this.maxText(220) }),
      go,
      // postęp zapisuje się po każdym dniu, więc wystarczy wczytać stronę
      this.button(T.quit, () => location.reload(), 'no'),
    );
    p.append(c);
    this.fitCard(c);
    go.focus({ preventScroll: true });
  }
  /** Plansza z kilkoma przyciskami; zwraca indeks wybranego. */
  menu(parts: HTMLElement[], options: Choice[], cls = '', extra?: HTMLElement): Promise<number> {
    const o = $('overlay');
    this.shownAt = performance.now();
    this.hideBubble();
    return new Promise((r) => {
      const buttons = document.createElement('div');
      buttons.className = 'options';
      buttons.append(...options.map((x, i) => this.button(x.label, () => {
        if (!this.cardReady) return;
        o.hidden = true;
        o.replaceChildren();
        r(i);
      }, x.tone)));
      const c = document.createElement('div');
      c.className = 'card';
      c.append(
        ...parts,
        buttons,
        ...(extra ? [extra] : []),
      );
      o.className = cls;
      o.replaceChildren(c);
      o.hidden = false;
      this.fitCard(c);
    });
  }
  row(...els: HTMLElement[]): HTMLElement {
    const d = document.createElement('div');
    d.className = 'row';
    d.append(...els);
    return d;
  }

  reset(): void {
    for (const b of this.targets.keys()) b.remove();
    this.targets.clear();
    this.chaos = this.timing = null;
    $('timing').hidden = true;
    this.meter(null);
    this.dark(false);
    this.eyes(null);
    this.typing = null;
    this.pending = null;
    $('choices').replaceChildren();
    this.bubble.hidden = true;
  }

  update(dt: number): void {
    for (const [b, tg] of this.targets) this.place(b, tg);
    if (this.timing) {
      this.timing.t += dt;
      $('timing-mark').style.left = `${this.marker() * 100}%`;
    }
    if (this.chaos) {
      // przyciski uciekają i zamieniają się miejscami
      const before = Math.floor(this.chaos.t / 1.1);
      this.chaos.t += dt;
      const box = $('choices');
      if (Math.floor(this.chaos.t / 1.1) !== before && box.firstElementChild) box.append(box.firstElementChild);
      [...box.children].forEach((c, i) => {
        const k = this.chaos!.t * 3 + i * 2;
        (c as HTMLElement).style.translate = `${Math.sin(k) * 9 * this.scale}px ${(Math.cos(k * 1.3) - 1.2) * 4 * this.scale}px`;
      });
    }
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
