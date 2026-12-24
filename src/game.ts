import * as art from './art';
import { musicRate, playTrack, sfx } from './audio';
import { drawCharacter, innocentLook, isNazi, naziLook, type Look, type Role } from './characters';
import * as D from './data';
import { T, lang, switchLang } from './i18n';
import { pick, rand, shuffle } from './pixels';
import * as save from './save';
import { Stunts } from './stunts';
import type { Choice, UI } from './ui';
import { SPOT, type Actor, type Mood, type World } from './world';

export type DayResult = 'ok' | 'poo' | 'fired' | 'tank' | 'won';

const NAZI_NAME = () => T.NAMES.uniform;

/** Ktoś z planu dnia; może już stać w kolejce. */
interface Guest {
  kind: D.Kind;
  role: Role;
  look: Look;
  rumble: boolean;
  mood?: Mood;
  /** ile pytań wytrzyma wstrzymywany megabąk */
  squeeze?: number;
  id?: D.RegularId;
  /** pan Edek, ten z legalnym wąsikiem */
  edek?: boolean;
  /** po ilu sekundach w kolejce nie wytrzyma; brak = twardziel */
  bladder?: number;
  actor?: Actor;
}
/** Numery, w których nikt nie podchodzi po prostu do kasy. */
const STUNTS: D.Kind[] = ['theft', 'parcel', 'fight', 'sneak', 'blackout', 'tank'];
/** Cena toalety. */
const FEE = 10;
/** Miejsca w kolejce, od najbliższego kasy. */
const QUEUE = [[1.05, -4.15], [1.7, -5.4], [0.95, -6.6]] as const;
/** Gdy lecą słoiki, kolejka chowa się w głębi alejki. */
const SHELTER = [[-1.25, -7.4], [-0.45, -8.3], [-1.3, -9.3]] as const;

export class Game {
  timers: { t: number; r: () => void }[] = [];
  visits = new Set<Promise<void>>();
  /** Ancymon, któremu aktualnie burczy. */
  gassy: Actor | null = null;
  gasT = 0;
  current: Actor | null = null;
  day = 0;
  stars = 3;
  money = 0;
  bank = 0;
  caught = 0;
  /** Kiedy ostatni ancymon naprawdę wyszedł; dwóch naraz być nie może. */
  away: Promise<void> = Promise.resolve();
  readonly stunts = new Stunts(this);
  gadgets: art.GadgetId[] = [];
  /** Tryb bez końca: ilu klientów już było; null = kampania. */
  endless: number | null = null;
  endlessCfg: D.Day = D.DAYS[0];
  tickers = new Set<(dt: number) => boolean>();
  usedToday = new Set<art.GadgetId>();
  villainsDone = 0;
  alarm = false;
  upcoming: Guest[] = [];
  /** Kto jest teraz obsługiwany. */
  serving: Guest | null = null;
  /** Złość kolejki 0..1, rośnie, gdy gracz zwleka z decyzją. */
  anger = 0;
  thinking = 0;
  ducking = false;
  /** Dzień wybrany w adresie: postęp się nie zapisuje. */
  testing = false;
  /** Dzień z fałszywym Edkiem: najwyżej raz na kampanię, szósty albo siódmy; -1 = wcale. */
  fakeEdek = -1;
  /** Przegrane z czołgiem w tej kampanii. */
  tankLosses = 0;
  grumbleT = 0;
  /** Czy Helmutowi nie podoba się obecny klient. */
  suspicious = false;
  /** Ile pytań wytrzyma wstrzymywany megabąk; 0 = zwykły. */
  squeeze = 0;
  growlT = 0;
  dogT = 0;
  time = 0;
  bags = new Map<readonly string[], string[]>();
  names = new Map<Actor, string>();

  constructor(readonly world: World, readonly ui: UI) {
    ui.onTalk = (t) => {
      if (this.current) this.current.talking = t;
    };
  }

  wait(sec: number): Promise<void> {
    return new Promise((r) => this.timers.push({ t: sec, r }));
  }

  /** Funkcja co klatkę, dopóki zwraca true. */
  ticker(f: (dt: number) => boolean): void {
    this.tickers.add(f);
  }
  tween(sec: number, f: (k: number) => void): Promise<void> {
    let t = 0;
    return new Promise((r) => this.ticker((dt) => {
      t += dt;
      f(Math.min(1, t / sec));
      if (t < sec) return true;
      r();
      return false;
    }));
  }
  /** Losowa kwestia bez powtórek, dopóki pula się nie wyczerpie. */
  line(pool: readonly string[]): string {
    let bag = this.bags.get(pool);
    if (!bag?.length) this.bags.set(pool, (bag = shuffle(pool)));
    return bag.pop()!;
  }
  has(id: art.GadgetId): boolean {
    return this.gadgets.includes(id);
  }
  /** Gadżet na jedno użycie dziennie. */
  spend(id: art.GadgetId): boolean {
    if (!this.has(id) || this.usedToday.has(id)) return false;
    this.usedToday.add(id);
    return true;
  }

  update(dt: number): void {
    this.time += dt;
    for (const f of [...this.tickers]) if (this.tickers.has(f) && !f(dt)) this.tickers.delete(f);
    this.updateQueue(dt);
    if (this.has('dog')) {
      if (this.dogT > 0 && (this.dogT -= dt) <= 0) this.world.gadgetOn('dog', false);
      this.world.dogMood(this.dogT > 0, this.time);
      // warczy dopiero na kogoś, kto stoi przy kasie, i powtarza co parę sekund
      const c = this.current;
      if (this.suspicious && c && !c.moving && c.mesh.visible && c.z > -3.2 && (this.growlT -= dt) <= 0) {
        this.growlT = rand(2.6, 3.6);
        this.bark(true);
      }
    }
    if (this.has('gasmeter')) this.world.gadgetOn('gasmeter', this.alarm && !!this.current && this.time % 0.5 < 0.28);
    for (const t of [...this.timers]) {
      t.t -= dt;
      if (t.t <= 0) {
        this.timers.splice(this.timers.indexOf(t), 1);
        t.r();
      }
    }
    const a = this.gassy;
    if (a && a.mesh.visible) {
      this.gasT -= dt;
      if (this.gasT <= 0) {
        this.gasT = this.cfg.gas * rand(0.7, 1.35);
        if (Math.random() < 0.55) this.fart(a);
        else this.gurgle(a);
      }
    }
  }
  get cfg(): D.Day {
    return this.endless === null ? D.DAYS[this.day] : this.endlessCfg;
  }
  head(a: Actor) {
    // z boku, żeby napis nie zasłaniał wąsika
    return { x: a.x + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 0.75), y: a.height * 0.72, z: a.z + 0.15 };
  }
  fart(a: Actor): void {
    sfx.fart();
    a.twitch(0.7);
    this.world.fart(a);
    this.world.popup(pick(T.farts), { ...this.head(a), y: a.height * 0.45 }, '#c5ec8a', 12);
  }
  gurgle(a: Actor): void {
    sfx.gurgle();
    a.twitch(1.1);
    this.world.popup(pick(T.gurgles), { ...this.head(a), y: a.height * 0.5 }, '#ffb85c', 12);
  }

  // ---------- pętla kampanii ----------
  async run(): Promise<void> {
    // ?level=1..7 wchodzi od razu w dany dzień, do testów; nie rusza zapisu gry
    const level = Number(new URLSearchParams(location.search).get('level'));
    if (Number.isInteger(level) && level >= 1 && level <= D.DAYS.length) await this.campaign(false, level - 1);
    for (;;) {
      const mode = await this.title();
      if (mode === 'new' && save.load()) {
        const sure = await this.ui.menu([this.ui.label(T.eraseAsk, { size: 12, align: 'center', maxW: this.ui.maxText(240) })], [{ label: T.eraseNo, tone: 'yes' }, { label: T.eraseYes, tone: 'no' }]);
        if (sure === 0) continue;
      }
      if (mode === 'endless') await this.playEndless();
      else await this.campaign(mode === 'continue');
    }
  }

  async campaign(resume: boolean, testDay: number | null = null): Promise<void> {
    this.testing = testDay !== null;
    const old = resume ? save.load() : null;
    this.endless = null;
    this.day = old?.day ?? testDay ?? 0;
    this.bank = old?.bank ?? (testDay ?? 0) * 120;
    this.caught = old?.caught ?? 0;
    this.gadgets = old?.gadgets ?? [];
    this.tankLosses = 0;
    this.fakeEdek = this.testing ? testDay! : (old?.fakeEdek ?? (Math.random() < 0.75 ? pick([5, 6]) : -1));
    if (!resume && !this.testing) save.clear();
    while (this.day < D.DAYS.length) {
      await this.intro();
      const caughtBefore = this.caught;
      let res = await this.playDay();
      while (res === 'tank') {
        // przegrana z czołgiem powtarza tylko czołg
        this.tankLosses++;
        const { money, villainsDone } = this;
        await this.lost('tank');
        this.fresh();
        this.money = money;
        this.villainsDone = villainsDone;
        res = (await this.stunts.tank()) === 'won' ? 'won' : 'tank';
      }
      if (res === 'won') {
        this.bank = this.money;
        if (!this.testing) {
          save.clear();
          save.unlock();
        }
        await this.won();
        return;
      }
      if (res === 'ok') {
        this.bank = this.money;
        this.keep(this.day + 1);
        await this.summary();
        await this.shop();
        this.day++;
        this.keep(this.day);
      } else {
        this.caught = caughtBefore;
        await this.lost(res);
      }
    }
  }

  keep(day: number): void {
    if (this.testing) return;
    save.store({ day, bank: this.bank, caught: this.caught, gadgets: this.gadgets, fakeEdek: this.fakeEdek });
  }

  async playEndless(): Promise<void> {
    this.gadgets = [];
    this.endless = 0;
    this.caught = 0;
    this.bank = 0;
    this.day = 0;
    this.fresh();
    this.world.dress(5, []);
    void playTrack(Math.floor(Math.random() * 7));
    let res: DayResult = 'ok';
    while (res === 'ok') {
      this.endlessCfg = D.endlessDay(this.endless, pick(D.DISGUISES));
      while (this.upcoming.length < 6) {
        for (let i = Math.random() < 0.35 ? 2 : 1; i > 0; i--) this.upcoming.push(this.guest(Math.random() < 0.5 ? 'shop' : 'pee', this.honestRole()));
        this.upcoming.push(this.nazi(pick(D.ENDLESS_STUNTS)));
        this.endlessCfg = D.endlessDay(this.endless, pick(D.DISGUISES));
      }
      await this.wait(0.3);
      const g = this.upcoming.shift()!;
      res = await this.serve(g);
      if (isNazi(g.look)) this.endless = this.endless + 1;
      musicRate(Math.min(1.35, 1 + this.endless * 0.012));
    }
    musicRate(1);
    const best = save.record(this.caught);
    if (res === 'fired') sfx.bad();
    await this.ui.card(
      [
        this.ui.label(T.endlessOver, { size: 18, color: '#d8487a' }),
        this.ui.img(art.drawFx(res === 'poo' ? 'poo' : 'star'), 3),
        this.ui.label(T.endlessText(this.caught, best, T.money(this.money)), { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
      ],
      T.toMenu,
    );
  }

  portrait(look: Look, mood: 'idle' | 'butt', k = 1): HTMLCanvasElement {
    return this.ui.img(
      drawCharacter(look, { view: 'front', step: 0, arms: mood, turn: 0, mouth: mood === 'butt' ? 'grit' : 'smile', blink: false, sweat: mood === 'butt' }),
      k,
    );
  }

  titleFooter(): HTMLElement {
    const mail = document.createElement('a');
    mail.href = 'mailto:roxton@poczta.fm?subject=No%20Nazi%20Can%20Poo';
    mail.setAttribute('aria-label', T.contact);
    mail.append(this.ui.label(T.contact, { size: 9, color: '#d8487a' }));
    const legal = document.createElement('div');
    legal.className = 'legal';
    legal.append(this.ui.label(T.rights, { size: 9, color: '#a0708f', align: 'center', maxW: this.ui.maxText(innerHeight < 500 ? 420 : 230) }), mail);
    const box = document.createElement('div');
    box.className = 'foot';
    box.append(this.ui.button(lang === 'pl' ? 'English' : 'Polski', switchLang, 'ask'), legal);
    return box;
  }

  async title(): Promise<'new' | 'continue' | 'endless'> {
    this.endless = null;
    this.reset();
    this.world.dress(0, []);
    this.ui.noHud();
    const old = save.load();
    const options: (Choice & { mode: 'new' | 'continue' | 'endless' })[] = [
      ...(old ? [{ label: T.resume(old.day + 1), tone: 'yes' as const, mode: 'continue' as const }] : []),
      { label: old ? T.newGame : T.start, tone: old ? 'no' : 'yes', mode: 'new' },
      ...(save.unlocked() ? [{ label: T.endless(save.best()), tone: 'no' as const, mode: 'endless' as const }] : []),
    ];
    const a = this.world.spawn(naziLook('uniform', 5));
    a.mesh.position.set(0, 0, SPOT.counter[1]);
    a.mood = 'poo';
    // plansza stoi z lewej, więc ancymon ma być po prawej
    if (innerWidth / innerHeight > 1.3) this.world.focus = { x: -1.15, y: 1.4, z: SPOT.counter[1] };
    const big = (t: string, color: string) => this.ui.label(t, { size: 24, color, outline: '#4a2545', pad: 5 });
    const logo = document.createElement('div');
    logo.className = 'logo';
    logo.append(
      this.ui.row(this.ui.img(art.drawItem('papier')), big('NO NAZI', '#ff8fb8'), this.ui.img(art.drawItem('przepychacz'))),
      big('CAN POO', '#ffd25e'),
    );
    const chosen = await this.ui.menu(
      [
        logo,
        this.ui.label(
          T.help,
          { size: 11, align: 'center', maxW: this.ui.maxText(innerHeight < 500 ? 420 : 230) },
        ),
        this.ui.label(matchMedia('(pointer: coarse)').matches ? T.controlsTouch : T.controlsMouse, { size: 10, color: '#a0708f', align: 'center' }),
      ],
      options,
      'title',
      this.titleFooter(),
    );
    return options[chosen].mode;
  }

  async intro(): Promise<void> {
    this.fresh();
    this.world.dress(this.day, this.gadgets);
    void playTrack(this.day);
    musicRate(1);
    await this.ui.card(
      [
        this.ui.label(T.DAYS[this.day].title, { size: 16, color: '#d8487a', align: 'center', maxW: this.ui.maxText(230) }),
        this.ui.label(T.DAYS[this.day].memo, { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
        this.ui.label(T.boss, { size: 10, color: '#a0708f' }),
      ],
      T.toWork,
    );
  }

  async summary(): Promise<void> {
    sfx.fanfare();
    await this.ui.card(
      [
        this.ui.label(T.shiftOver, { size: 16, color: '#2f8f82' }),
        this.ui.row(...[0, 1, 2].map((i) => {
          const c = this.ui.img(art.drawFx('star'), 2);
          if (i >= this.stars) c.style.filter = 'grayscale(1) opacity(.3)';
          return c;
        })),
        this.ui.label(T.summary(T.money(this.money), this.caught), { size: 11, align: 'center' }),
      ],
      T.toShop,
    );
  }

  /** Między dniami: jeden z trzech wylosowanych gadżetów. */
  async shop(): Promise<void> {
    const offer = shuffle(D.GADGETS.filter((x) => !this.has(x.id))).slice(0, 3);
    if (!offer.length) return;
    let bought: art.GadgetId | null = null;
    const goods = document.createElement('div');
    goods.className = 'goods';
    const wide = innerWidth < innerHeight ? this.ui.maxText(130) : 82;
    for (const x of offer) {
      const b = document.createElement('button');
      const [name, text] = T.GADGETS[x.id];
      b.type = 'button';
      b.className = 'good';
      b.disabled = this.bank < x.price;
      b.setAttribute('aria-label', `${name}, ${T.money(x.price)}. ${text}`);
      b.append(
        this.ui.img(art.gadgetTex(x.id)),
        this.ui.label(name, { size: 10, color: '#d8487a' }),
        this.ui.label(text, { size: 9, align: innerWidth < innerHeight ? 'left' : 'center', maxW: wide }),
        this.ui.label(T.money(x.price), { size: 11 }),
      );
      b.onclick = () => {
        if (bought || !this.ui.cardReady) return;
        bought = x.id;
        this.bank -= x.price;
        sfx.cash();
        document.querySelector<HTMLButtonElement>('#overlay .btn')?.click();
      };
      goods.append(b);
    }
    await this.ui.card(
      [this.ui.label(T.shopTitle, { size: 16, color: '#2f8f82' }), this.ui.label(T.shopText(T.money(this.bank)), { size: 11, align: 'center', maxW: this.ui.maxText(280) }), goods],
      T.skipShop,
    );
    if (bought) this.gadgets.push(bought);
  }

  async lost(why: DayResult): Promise<void> {
    musicRate(1);
    if (why === 'tank') {
      sfx.bad();
      await this.ui.card(
        [this.ui.label(T.tankLost, { size: 18, color: '#d8487a' }), this.ui.img(art.tankTex(false, false), 0.8), this.ui.label(T.tankLostText, { size: 11, align: 'center', maxW: this.ui.maxText(260) })],
        T.tankRetry,
      );
      return;
    }
    if (why === 'fired') sfx.bad();
    await this.ui.card(
      why === 'poo'
        ? [
            this.ui.label(T.lost, { size: 20, color: '#d8487a' }),
            this.ui.img(art.drawFx('poo'), 3),
            this.ui.label(T.lostText, { size: 11, align: 'center', maxW: this.ui.maxText(280) }),
          ]
        : [
            this.ui.label(T.fired, { size: 20, color: '#d8487a' }),
            this.portrait(innocentLook('kierownik', false), 'idle', 0.75),
            this.ui.label(T.firedText, { size: 11, align: 'center', maxW: this.ui.maxText(280) }),
          ],
      T.retry,
    );
  }

  async won(): Promise<void> {
    this.reset();
    this.world.dress(6, this.gadgets);
    sfx.fanfare();
    await this.ui.card(
      [
        this.ui.label(T.won, { size: 22, color: '#ffd25e', outline: '#4a2545' }),
        this.portrait(naziLook('uniform', 5), 'butt'),
        this.ui.label(
          T.wonText(T.money(this.money), this.caught),
          { size: 11, align: 'center', maxW: this.ui.maxText(290) },
        ),
      ],
      T.whatNext,
    );
    for (const id of ['halinka', 'zenek', 'kinga', 'rysiek'] as const) {
      await this.ui.card(
        [
          this.ui.label(T.REGULARS[id].name, { size: 15, color: '#d8487a' }),
          this.portrait(D.regularLook(id), 'idle'),
          this.ui.label(T.REGULARS[id].epilogue, { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
        ],
        T.next,
      );
    }
    await this.ui.card(
      [
        this.ui.label(T.EDEK.name, { size: 15, color: '#d8487a' }),
        this.portrait(D.edekLook(), 'idle'),
        this.ui.label(T.EDEK.epilogue, { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
      ],
      T.next,
    );
    await this.ui.card(
      [
        this.ui.label(NAZI_NAME(), { size: 15, color: '#d8487a' }),
        this.portrait(naziLook('uniform', 5), 'butt'),
        this.ui.label(T.naziEpilogue, { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
      ],
      T.again,
    );
  }

  /** Czysty sklep na początek zmiany. */
  fresh(): void {
    this.reset();
    this.stars = 3;
    this.money = this.bank;
    this.usedToday.clear();
    this.villainsDone = 0;
    this.hud();
  }
  hud(): void {
    if (this.endless !== null) {
      this.ui.hud(T.stoppedCount(this.caught), this.stars, this.money, null);
      return;
    }
    // Ciśnienie: stała krzywa przez kampanię, rośnie z każdą odmową
    const base = [0.03, 0.12, 0.25, 0.4, 0.55, 0.72, 0.88, 1];
    const all = this.cfg.villain.length + 1;
    const k = Math.min(1, this.villainsDone / all);
    this.ui.hud(T.dayOf(this.day + 1), this.stars, this.money, base[this.day] + (base[this.day + 1] - base[this.day]) * k);
  }
  /** Przerywa wszystko, co się dzieje, bo ancymon dopadł toalety. */
  abort(): void {
    this.timers = [];
    this.tickers.clear();
    this.visits.clear();
    this.ui.reset();
    this.world.clearItems();
    this.world.follow = null;
    for (const a of this.world.actors) a.cancel();
  }
  reset(): void {
    this.timers = [];
    this.tickers.clear();
    this.names.clear();
    this.away = Promise.resolve();
    this.alarm = this.suspicious = false;
    this.upcoming = [];
    this.serving = null;
    this.anger = this.thinking = 0;
    this.ducking = false;
    this.dogT = 0;
    this.visits.clear();
    this.gassy = this.current = null;
    this.ui.reset();
    this.world.reset();
  }

  // ---------- jeden dzień ----------
  /** Między dwiema wizytami ancymona zawsze jest ktoś zwykły. */
  plan(): D.Kind[] {
    const { honest, villain, finale } = this.cfg;
    const h = [honest[0], ...(this.day ? shuffle(honest.slice(1)) : honest.slice(1))];
    const gaps = shuffle(h.map((_, i) => i).slice(this.day ? 0 : 1, -1)).slice(0, villain.length);
    const v = shuffle(villain);
    return [...h.flatMap((k, i) => (gaps.includes(i) ? [k, v.pop()!] : [k])), finale];
  }
  guest(kind: 'shop' | 'pee', role: Role): Guest {
    // część sikających nie doczeka swojej kolejki (dzieci zawsze doczekają)
    const bladder = kind === 'pee' && role !== 'dziecko' && Math.random() < 0.5 ? rand(11, 20) : undefined;
    if (this.endless !== null && Math.random() < 0.08) return this.edek(kind);
    const odd = Math.random() < this.cfg.decoy;
    const rumble = odd && Math.random() < 0.3;
    return { kind, role, rumble, bladder, look: innocentLook(role, odd && !rumble) };
  }
  edek(kind: 'shop' | 'pee'): Guest {
    return { kind, role: 'pan', rumble: false, edek: true, look: D.edekLook() };
  }
  /** Ktoś wychodzi z kolejki, reszta przesuwa się do przodu. */
  dropGuest(g: Guest): void {
    const i = this.upcoming.indexOf(g);
    const sly = (x?: Guest | null) => !!x && !['shop', 'pee', 'regular'].includes(x.kind);
    // między wizytami ancymona musi zostać ktoś zwykły
    if (sly(i ? this.upcoming[i - 1] : this.serving) && sly(this.upcoming[i + 1])) this.upcoming[i] = this.guest('shop', this.honestRole());
    else this.upcoming.splice(i, 1);
    this.fillQueue();
  }
  /** Kałuże za uciekającym. */
  leak(a: Actor): void {
    sfx.piddle();
    this.world.popup('PSSSS…', { x: a.x, y: 1.1, z: a.z + 0.2 }, '#ffe873');
    this.world.puddle(a.x, a.z + 0.1);
    let last = a.z;
    a.onStep = () => {
      sfx.step();
      if (last - a.z > 0.5) {
        last = a.z;
        this.world.puddle(a.x, a.z + 0.2);
      }
    };
  }
  /** Nie wytrzymał w kolejce. */
  queueAccident(g: Guest): void {
    const a = g.actor!;
    this.leak(a);
    a.mood = 'calm';
    a.sad = true;
    this.world.popup(this.line(T.QUEUE_ACCIDENT), { x: a.x, y: a.height + 0.2, z: a.z + 0.1 }, '#ffe873', 13);
    this.pay(10);
    this.dropGuest(g);
    void a.walk([[0.4, -7.4], [0.1, SPOT.spawn[1]]], 3.4).then(() => a.remove());
  }
  /** Dostawia ludzi na koniec kolejki i przesuwa ją ku kasie. Ancymon czeka jak wszyscy. */
  fillQueue(): void {
    for (const [i, g] of this.upcoming.slice(0, this.cfg.queue).entries()) {
      const spot = (this.ducking ? SHELTER : QUEUE)[i];
      if (g.actor) {
        if (Math.hypot(g.actor.x - spot[0], g.actor.z - spot[1]) > 0.2) void g.actor.walk([spot], this.ducking ? 4.6 : 2.4);
        continue;
      }
      // za numerem popisowym nikt jeszcze nie stoi, a dwóch ancymonów naraz być nie może
      if (STUNTS.includes(g.kind)) return;
      if (isNazi(g.look) && [...this.world.actors].some((a) => isNazi(a.look))) return;
      g.actor = this.world.spawn(g.look);
      g.actor.mood = g.mood ?? (g.kind === 'pee' ? 'pee' : 'calm');
      sfx.bell();
      void g.actor.walk([[0.7, -9.6 + i * 0.4], spot], 3);
    }
  }
  /** Odsuwa kolejkę z toru lotu towaru i przywraca ją w tej samej kolejności. */
  duck(on: boolean): void {
    this.ducking = on;
    if (on) for (const g of this.upcoming) g.actor?.jump();
    this.fillQueue();
  }
  /** Następny klient: z kolejki albo, gdy jest pusta, prosto z drzwi. */
  async welcome(g: Guest): Promise<Actor> {
    const queued = g.actor;
    const sly = isNazi(g.look) && g.kind !== 'naziBuy';
    const a = queued ? this.receive(queued, sly) : this.enter(g.look, sly);
    a.angry = false;
    a.mood = g.mood ?? (g.kind === 'pee' ? 'pee' : 'calm');
    this.fillQueue();
    await (queued ? a.walk([SPOT.counter], 3.4) : this.toCounter(a));
    return a;
  }
  updateQueue(dt: number): void {
    const line = this.upcoming.filter((g) => g.actor);
    if (!line.length) {
      this.anger = 0;
      return;
    }
    if (this.ui.waiting) {
      this.thinking += dt;
      // chwila na zastanowienie jest za darmo
      if (this.thinking > 1.8) this.anger += dt / (this.has('tea') ? 9 : 6.75);
    } else {
      this.thinking = 0;
      this.anger = Math.max(0, this.anger - dt * 0.045);
    }
    for (const g of line) {
      if (g.bladder === undefined || g.actor!.moving || this.ducking) continue;
      g.bladder -= dt;
      if (g.bladder <= 0) {
        this.queueAccident(g);
        return;
      }
    }
    line.forEach((g, i) => (g.actor!.angry = this.anger > 0.3 + i * 0.15));
    this.grumbleT -= dt;
    if (this.anger > 0.25 && this.grumbleT <= 0) {
      this.grumbleT = 2.6 - this.anger * 1.4;
      const a = pick(line).actor!;
      sfx.grumble();
      this.world.popup(this.line(this.anger > 0.65 ? T.QUEUE_MAD : T.QUEUE_BORED), { x: a.x, y: a.height + 0.12, z: a.z + 0.1 }, this.anger > 0.65 ? '#ff8f8f' : '#ffe99a', 12);
    }
    if (this.anger < 1) return;
    // wychodzi ostatni; ancymon i stali bywalcy nie odpuszczają
    const g = line.at(-1)!;
    const a = g.actor!;
    if (isNazi(a.look) || g.kind === 'regular') {
      this.anger = 0.8;
      return;
    }
    this.anger = 0.35;
    a.mood = 'calm';
    a.angry = true;
    a.jump();
    sfx.bad();
    this.world.popup(this.line(T.QUEUE_QUIT), { x: a.x, y: a.height + 0.25, z: a.z + 0.1 }, '#ff7f8f', 14);
    this.pay(15);
    this.dropGuest(g);
    void a.walk([[0.4, -7.4], [0.1, SPOT.spawn[1]]], 3.6).then(() => a.remove());
  }

  honestRole(): Role {
    const known = (this.endless === null ? D.DAYS.slice(1, this.day + 1).map((d) => d.disguise) : D.DISGUISES).filter((r) => r !== 'kierownik' && r !== 'uniform');
    return Math.random() < 0.45 && known.length ? pick(known) : pick(['pan', 'studentka'] as const);
  }

  async playDay(): Promise<DayResult> {
    // pierwszy sikający to zawsze uczciwy sobowtór przebrania dnia
    // (prawdziwy kierownik pracuje dziś zdalnie, więc jego sobowtóra nie ma)
    let doubleShown = this.day === 0 || this.cfg.disguise === 'kierownik';
    const regulars = [...this.cfg.regulars];
    const plan = this.plan();
    // Edek wchodzi za ostatniego klienta danego rodzaju
    const edekKind = D.EDEK_DAYS[this.day];
    const edekAt = edekKind ? plan.lastIndexOf(edekKind) : -1;
    for (const [at, kind] of plan.entries()) {
      if (at === edekAt) this.upcoming.push(this.edek(edekKind));
      else if (kind === 'regular') {
        const id = regulars.shift()!;
        this.upcoming.push({ kind, id, role: 'pan', rumble: false, look: D.regularLook(id) });
      } else if (kind === 'shop' || kind === 'pee') {
        const double = kind === 'pee' && !doubleShown;
        if (double) doubleShown = true;
        this.upcoming.push(this.guest(kind, double ? this.cfg.disguise : this.honestRole()));
      } else {
        const g = this.nazi(kind);
        if (kind === 'naziAsk' && this.day >= 5 && this.day === this.fakeEdek) Object.assign(g, { role: 'pan', edek: true, look: D.fakeEdekLook() });
        this.upcoming.push(g);
      }
    }
    while (this.upcoming.length) {
      await this.wait(0.35);
      const res = await this.serve(this.upcoming.shift()!);
      if (res !== 'ok') return res;
    }
    await Promise.all([...this.visits, this.away]);
    await this.wait(1.2);
    return 'ok';
  }

  async serve(g: Guest): Promise<DayResult> {
    this.serving = g;
    if (g.kind === 'shop' || g.kind === 'pee') return this.serveInnocent(g);
    if (g.kind === 'regular') return this.serveRegular(g);
    const res = await this.villain(g.kind, g);
    this.villainsDone++;
    this.hud();
    return res;
  }

  /** Wizyta ancymona; look przyda się tylko wtedy, gdy podchodzi do kasy. */
  nazi(kind: D.Kind): Guest {
    const older = D.DAYS.slice(0, this.day).map((d) => d.disguise);
    const role = older.length && Math.random() < 0.25 ? pick(older) : this.cfg.disguise;
    const { hold, paint, mega, tells } = this.cfg;
    const wants = kind !== 'naziBuy';
    const color = role !== 'uniform' && wants && Math.random() < paint ? pick(['alien', 'robot', 'carrot'] as const) : null;
    const holds = wants && Math.random() < hold;
    return {
      kind, role, rumble: false, look: naziLook(role, tells, color),
      mood: !wants ? 'calm' : holds ? 'hold' : 'poo',
      squeeze: holds && Math.random() < mega ? 2 : 0,
    };
  }

  async villain(kind: D.Kind, g: Guest = this.nazi(kind)): Promise<DayResult> {
    const { role } = g;
    // przy numerach z biciem i szarpaniną bez stroju dziecka
    const adult: Role = role === 'dziecko' ? 'hydraulik' : role;
    await this.away;
    switch (kind) {
      case 'theft': return this.stunts.theft(adult);
      case 'parcel': return this.stunts.parcel(role);
      case 'fight': return this.stunts.fight(adult);
      case 'blackout':
        await Promise.all(this.visits);
        return this.stunts.blackout(role);
      case 'sneak': return this.withSneak(role);
      case 'tank':
        await Promise.all(this.visits);
        return (await this.stunts.tank()) === 'won' ? 'won' : 'tank';
      default: return this.serveNazi(g);
    }
  }

  /** Zwykły klient przy kasie, a za nim ktoś idzie bokiem do WC. */
  async withSneak(role: Role): Promise<DayResult> {
    await Promise.all(this.visits);
    const { end, actor } = this.stunts.sneak(role);
    const serve = this.serveInnocent(this.guest('shop', pick(['pan', 'studentka'] as const)));
    const first = await Promise.race([serve, end]);
    if (first !== 'reached') {
      const res = first === 'caught' ? await serve : first;
      if (res !== 'ok') return res as DayResult;
      if ((await end) === 'caught') return 'ok';
    }
    this.abort();
    for (const a of [...this.world.actors]) if (a !== actor) a.remove();
    for (const g of this.upcoming) g.actor = undefined;
    actor.sneaky = false;
    if (await this.lockSaves(actor)) return 'ok';
    return this.disaster(actor, true);
  }

  /** Stały bywalec: obie odpowiedzi są dobre, tylko historia idzie inaczej. */
  async serveRegular(g: Guest): Promise<DayResult> {
    const id = g.id!;
    const before = D.DAYS.slice(0, this.day).filter((d) => d.regulars.includes(id)).length;
    const story = T.REGULARS[id];
    const scene = story.scenes[before % story.scenes.length];
    const a = await this.welcome(g);
    this.names.set(a, story.name);
    if (id === 'rysiek') this.suspicious = true;
    if (scene.items) this.world.showItems(scene.items);
    await this.say(a, scene.line);
    const c = await this.ui.choose(scene.options.map((o, i) => ({ label: o.label, tone: i ? 'ask' : 'yes' })), this.patience + 3);
    this.world.clearItems();
    const o = scene.options[Math.max(0, c)];
    if (c >= 0 && o.money > 0) {
      sfx.cash();
      this.earn(o.money, a);
    } else if (c >= 0 && o.money < 0) this.pay(-o.money);
    await this.say(a, c < 0 ? T.regularIgnored : o.reply);
    await this.wait(0.8);
    void this.leave(a);
    return 'ok';
  }

  enter(look: Look, nazi = false): Actor {
    sfx.bell();
    return this.receive(this.world.spawn(look), nazi);
  }
  /** Ta osoba jest teraz obsługiwana. */
  receive(a: Actor, nazi = false): Actor {
    this.current = a;
    this.alarm = Math.random() < (nazi ? 0.85 : 0.12);
    this.suspicious = Math.random() < (nazi ? 0.7 : 0.1);
    this.growlT = 0.5;
    a.onStep = () => sfx.step();
    return a;
  }
  /** Helmut: warknięcie przy kasie albo szczekanie na kogoś w głębi sklepu. */
  bark(growl = false): void {
    if (growl) sfx.growl();
    else sfx.bark();
    this.dogT = growl ? 1.1 : 0.7;
    this.world.gadgetOn('dog', true);
    const w = Math.min(1.25, this.world.halfWidth(-1.6) * 0.8);
    this.world.popup(pick(growl ? T.growls : T.barks), { x: -w * 0.28, y: 0.62, z: -1.6 }, growl ? '#ff9f8a' : '#ffd25e', 9);
  }
  /** Ancymon wychodzi; następny nie wejdzie, póki ten nie zniknie. */
  sendAway(a: Actor, speed = 2.6): void {
    this.away = this.leave(a, speed);
    void this.away.then(() => this.fillQueue());
  }
  /** Kierownik przez głośnik. */
  boss(line: string): Promise<void> {
    const cur = this.current;
    this.current = null;
    return this.ui.say(T.speaker, line, 200, true).then(async () => {
      await this.wait(1.1);
      this.current ??= cur;
      this.ui.hideBubble();
    });
  }
  stopped(a: Actor): void {
    this.caught++;
    sfx.good();
    this.world.popup(this.line(T.STOPPED), { x: 0, y: 2.05, z: a.z + 0.3 }, '#b8f2a6', 14);
    this.hud();
  }
  pay(n: number): void {
    const real = Math.min(n, this.money);
    this.money -= real;
    this.world.popup(`-${T.money(real)}`, { x: 0, y: 1.7, z: -2.2 }, '#ff7f8f');
    this.hud();
  }
  /** Zamek na jedno użycie: ancymon odbija się od drzwi. */
  async lockSaves(a: Actor, away = true): Promise<boolean> {
    if (!this.spend('lock')) return false;
    this.current = a;
    this.ui.hideBubble();
    this.world.focus = { x: SPOT.wc[0], y: 1.15, z: SPOT.wc[1] };
    if (Math.hypot(a.x - SPOT.wc[0], a.z - SPOT.wc[1]) > 0.5) await a.walk([[2.6, -3.7], SPOT.wc], 5);
    this.world.popup(T.lockClick, { x: a.x - 0.5, y: 2.2, z: a.z }, '#ffd25e', 14);
    for (let i = 0; i < 3; i++) {
      sfx.door();
      this.world.rattle(1.4);
      await this.wait(0.25);
      this.world.rattle(0);
      await this.wait(0.12);
    }
    await this.say(a, this.line(T.LOCKED), true);
    await this.wait(0.6);
    this.world.focus = null;
    if (away) {
      this.stopped(a);
      this.sendAway(a, 3.4);
    }
    return true;
  }
  toCounter(a: Actor, speed = 3.4): Promise<void> {
    return a.walk([[0.45, -5.5], SPOT.counter], speed);
  }
  leave(a: Actor, speed = 3): Promise<void> {
    // przyłapany skradacz nie może zabrać dymka klientowi przy kasie
    if (this.current === a) this.current = null;
    if (!this.current) this.ui.hideBubble();
    return a.walk([[-0.95, -3.7], [-0.8, -7], [0.1, SPOT.spawn[1]]], speed).then(() => {
      if (this.gassy === a) this.gassy = null;
      a.remove();
    });
  }
  say(a: Actor, line: string, nazi = false): Promise<void> {
    // pod przebraniem zawsze słychać trochę basu
    const base = D.PITCH[a.look.role];
    return this.ui.say(this.names.get(a) ?? T.NAMES[a.look.role], line, nazi ? 150 + (base - 150) * 0.45 : base);
  }
  async refuse(): Promise<void> {
    await this.ui.say(T.you, this.line(T.REFUSALS), 260, true);
    await this.wait(0.55);
  }
  loseStar(a?: Actor): DayResult {
    const at = { x: a?.x ?? 0, y: (a?.height ?? 1.8) + 0.1, z: (a?.z ?? -2.75) + 0.2 };
    if (this.stars > 0 && this.spend('cactus')) {
      sfx.good();
      this.world.popup(T.cactusSaves, at, '#b8f2a6');
      return 'ok';
    }
    this.stars--;
    sfx.bad();
    this.world.popup(T.minusStar, at, '#ff7f8f');
    this.hud();
    return this.stars <= 0 ? 'fired' : 'ok';
  }
  earn(n: number, a?: Actor): void {
    this.money += n;
    this.world.popup(`+${T.money(n)}`, { x: (a?.x ?? 0) + 0.3, y: (a?.height ?? 1.9) * 0.8, z: (a?.z ?? -2.75) + 0.3 }, '#ffd25e');
    this.world.emit('coin', { x: -0.9, y: 1.3, z: -1.4 }, 6, 1, 0.13);
    this.hud();
  }

  /** Kasowanie całych zakupów jednym kliknięciem. */
  async sale(a: Actor, items: art.Item[], line: string, nazi: boolean): Promise<{ sold: boolean; res: DayResult }> {
    this.world.showItems(items.map((i) => i.id));
    await this.say(a, line, nazi);
    const total = items.reduce((s, i) => s + i.price, 0);
    const c = await this.ui.choose(
      [{ label: T.sell(T.money(total)), tone: 'yes' }, { label: T.refuseSale, tone: 'no' }],
      this.patience,
    );
    if (c === 0) {
      items.forEach((_, i) => sfx.beep(i));
      this.world.sellItems();
      await this.wait(items.length * 0.1 + 0.1);
      sfx.cash();
      this.earn(total, a);
      return { sold: true, res: 'ok' };
    }
    this.world.clearItems();
    a.sad = true;
    const res = this.loseStar(a);
    await this.say(a, this.line(T.SHOP_REFUSED), nazi);
    await this.wait(0.7);
    return { sold: false, res };
  }

  get patience(): number {
    return this.cfg.patience * 0.75 * (this.has('tea') ? 1.4 : 1);
  }

  basket(from: art.Item[], min: number, max: number): art.Item[] {
    return shuffle(from).slice(0, Math.floor(rand(min, max + 1)));
  }
  lines(set: Record<'any' | Role, string[]>, role: Role): string {
    const own = set[role];
    return this.line(own.length && Math.random() < 0.6 ? own : set.any);
  }

  // ---------- uczciwi ----------
  async serveInnocent(g: Guest): Promise<DayResult> {
    const { kind, role, rumble } = g;
    const a = await this.welcome(g);
    if (g.edek) this.names.set(a, T.EDEK.name);

    if (kind === 'shop') {
      const mix = Math.random() < 0.2 ? [...art.GROCERIES, art.TOILETRIES[0]] : art.GROCERIES;
      const { sold, res } = await this.sale(a, this.basket(mix, 2, 4), g.edek ? this.line(T.EDEK.shop) : this.lines(T.SHOP_LINES, role), false);
      if (res !== 'ok') return res;
      if (sold) {
        await this.say(a, this.line(T.SHOP_THANKS));
        await this.wait(0.35);
      }
      void this.leave(a);
      return 'ok';
    }

    await this.say(a, g.edek ? this.line(T.EDEK.pee) : this.lines(T.PEE_LINES, role));
    if (rumble) {
      this.gurgle(a);
      await this.wait(0.9);
      await this.say(a, T.hungry);
    }
    const c = await this.askLoop(a, () => (g.edek ? this.line(T.EDEK.sure) : this.lines(T.PEE_SURE, role)), false);
    if (c === 'fee') {
      await this.ui.say(T.you, T.feeAsk(T.money(FEE)), 260, true);
      await this.wait(0.4);
      if (role !== 'dziecko' && Math.random() < 0.4) {
        // za drogo: obraża się, wychodzi i nie donosi
        a.sad = true;
        a.angry = true;
        await this.say(a, this.line(T.FEE_NO));
        await this.wait(0.4);
        this.leak(a);
        a.mood = 'calm';
        this.pay(8);
        await this.wait(0.3);
        void this.leave(a, 3.8);
        return 'ok';
      }
      sfx.cash();
      this.earn(FEE, a);
      await this.say(a, this.line(T.FEE_YES));
      await this.wait(0.3);
    }
    if (c === 'let' || c === 'fee') {
      a.jump();
      void this.say(a, this.line(T.PEE_THANKS));
      const show = this.world.narrow;
      if (show) this.world.follow = a;
      let inside = () => {};
      const entered = new Promise<void>((r) => (inside = r));
      const v = this.visit(a, inside);
      this.visits.add(v);
      void v.then(() => this.visits.delete(v));
      if (show) {
        // kamera odprowadza klienta aż do zamknięcia drzwi i wraca do lady
        await entered;
        this.world.follow = null;
        await this.wait(0.3);
      } else await this.wait(1.1);
      if (this.current === a) this.current = null;
      this.ui.hideBubble();
      return 'ok';
    }
    // odmowa niewinnemu = kałuża (dziecko po prostu ucieka do mamy)
    if (c === 'refuse') await this.refuse();
    a.sad = true;
    const res = this.loseStar(a);
    if (role === 'dziecko') await this.say(a, T.childRefused);
    else {
      this.leak(a);
      await this.say(a, this.line(T.PEE_ACCIDENT));
    }
    a.mood = 'calm';
    await this.wait(0.7);
    const gone = this.leave(a, 4);
    if (res !== 'ok') await gone;
    return res;
  }

  /** Uczciwa wizyta w toalecie, toczy się w tle. */
  async visit(a: Actor, inside: () => void): Promise<void> {
    await a.walk([[2.6, -3.7], SPOT.wc], 4);
    this.world.setDoor(true);
    sfx.door();
    await this.wait(0.3);
    a.mesh.visible = false;
    this.world.setDoor(false);
    await this.wait(0.35);
    sfx.door();
    inside();
    await this.wait(1);
    sfx.piddle();
    await this.wait(1.3);
    sfx.flush();
    await this.wait(0.8);
    this.world.setDoor(true);
    sfx.door();
    a.mood = 'calm';
    a.mesh.visible = true;
    this.world.emit('heart', { x: a.x - 0.1, y: a.height + 0.1, z: a.z }, 5, 0.8, 0.2, 0.5);
    this.earn(5, a);
    await this.wait(0.35);
    this.world.setDoor(false);
    await a.walk([[2.2, -4.2], [-0.95, -5], [-0.8, -7], [0.1, SPOT.spawn[1]]], 3.2);
    a.remove();
  }

  /** Trzy razy większy, bo dwa razy wstrzymany. */
  async megaFart(a: Actor): Promise<void> {
    this.squeeze = 0;
    a.mood = 'poo';
    a.twitch(2.2);
    sfx.gurgle();
    this.world.shake(0.05);
    await this.wait(0.55);
    a.jump();
    sfx.megaFart();
    this.world.popup(pick(T.megaFarts), { x: 0, y: 1.05, z: a.z + 0.4 }, '#c5ec8a', 26);
    for (const g of this.upcoming) if (g.actor && !g.actor.moving) g.actor.jump();
    for (let i = 0; i < 6; i++) {
      this.world.fart(a, 3);
      this.world.shake(0.42 - i * 0.03);
      await this.wait(0.2);
    }
    this.gassy = a;
    this.gasT = 2.5;
    await this.wait(0.5);
    await this.say(a, this.line(T.MEGA_FAIL), true);
    await this.wait(0.5);
  }

  async askLoop(a: Actor, sure: () => string, nazi: boolean): Promise<'let' | 'refuse' | 'timeout' | 'fee'> {
    let asks = 2;
    // cennik nie wisi na stałe, więc przycisk pojawia się tylko przy niektórych
    const fee = this.day > 0 && Math.random() < 0.6;
    for (;;) {
      const c = await this.ui.choose(
        [
          { label: T.letIn, tone: 'yes' },
          { label: T.refuse, tone: 'no' },
          ...(asks > 0 ? [{ label: T.ASK_SURE, tone: 'ask' as const }] : []),
          ...(fee ? [{ label: T.feeBtn(T.money(FEE)), tone: 'fee' as const }] : []),
        ],
        this.patience,
      );
      if (c === 0) return 'let';
      if (c === 1) return 'refuse';
      if (c === -1) return 'timeout';
      if (fee && c === (asks > 0 ? 3 : 2)) return 'fee';
      asks--;
      await this.ui.say(T.you, T.ASK_SURE, 260, true);
      await this.wait(0.3);
      if (nazi && a.mood === 'hold' && this.squeeze > 1) {
        // twardziel: pierwsze pytanie jeszcze wytrzyma, ledwo
        this.squeeze--;
        a.twitch(1.3);
        sfx.squeak();
        this.world.popup(pick(T.squeaks), this.head(a), '#c5ec8a', 10);
        await this.wait(0.5);
        await this.say(a, this.line(T.HOLD_ALMOST), true);
        continue;
      }
      if (nazi && a.mood === 'hold' && this.squeeze === 1) {
        await this.megaFart(a);
        continue;
      }
      if (nazi && a.mood === 'hold') {
        // wstrzymywał aż do tego pytania
        a.mood = 'poo';
        this.world.shake(0.04);
        for (let i = 0; i < 4; i++) {
          this.fart(a);
          sfx.fart(1.5);
          await this.wait(0.24);
        }
        this.gassy = a;
        this.gasT = 2;
        await this.wait(0.3);
        await this.say(a, this.line(T.HOLD_FAIL), true);
        await this.wait(0.5);
        continue;
      }
      if (nazi) {
        this.gurgle(a);
        await this.wait(0.35);
      }
      await this.say(a, sure(), nazi);
    }
  }

  // ---------- ancymon ----------
  async serveNazi(g: Guest): Promise<DayResult> {
    const { kind, role } = g;
    const lines = g.edek ? T.FAKE_EDEK : T.NAZI[role]!;
    const honest = kind === 'naziBuy';
    const { haggle } = this.cfg;
    const color = g.look.paint;
    this.squeeze = g.squeeze ?? 0;
    const a = await this.welcome(g);
    if (g.edek) this.names.set(a, T.EDEK.name);
    if (a.mood === 'poo') {
      this.gassy = a;
      this.gasT = rand(0.3, 1.2);
    }

    if (honest || kind === 'naziTrick') {
      const { sold, res } = await this.sale(a, this.basket(art.TOILETRIES, 1, 3), this.line(honest ? T.NAZI_BUY : T.NAZI_TRICK_BUY), true);
      if (res !== 'ok') return res;
      if (honest || !sold) {
        if (sold) {
          await this.say(a, this.line(T.NAZI_BUY_THANKS), true);
          await this.wait(0.5);
        }
        this.sendAway(a);
        return 'ok';
      }
    }

    // im większe Ciśnienie, tym bardziej zdesperowane argumenty
    const tier = this.endless !== null ? pick([0, 1, 2]) : Math.floor(this.day / 2) - 1;
    const haggles = Array.from({ length: Math.round(rand(...haggle)) }, (_, i) => this.line(tier >= 0 && i % 2 === 0 ? T.DESPERATE[Math.min(2, tier)] : lines.haggle));
    const sures = [...(color ? [this.line(T.PAINT[color])] : []), this.line(lines.sure), this.line(lines.sure)];
    let line = kind === 'naziTrick' ? this.line(T.NAZI_TRICK_ASK) : this.line(lines.ask);
    let n = 0;
    for (;;) {
      await this.say(a, line, true);
      const c = await this.askLoop(a, () => sures[n++ % sures.length], true);
      if (c === 'fee') {
        // zapłaci każde pieniądze, a to znaczy: wchodzi
        await this.ui.say(T.you, T.feeAsk(T.money(FEE)), 260, true);
        await this.wait(0.4);
        this.earn(FEE, a);
        await this.say(a, this.line(T.FEE_NAZI), true);
      }
      if (c !== 'refuse') return (await this.lockSaves(a)) ? 'ok' : this.disaster(a);
      await this.refuse();
      const next = haggles.shift();
      if (!next) break;
      if (a.mood !== 'hold') this.fart(a);
      line = next;
    }
    a.mood = 'poo';
    this.stopped(a);
    this.earn(20, a);
    if (kind === 'rage') return this.stunts.rage(a);
    await this.say(a, this.line(T.NAZI_LEAVE), true);
    await this.wait(0.6);
    this.sendAway(a, 2.6);
    return 'ok';
  }

  /** Nazi robi dwójkę. Wszystko stracone. */
  async disaster(a: Actor, atDoor = false): Promise<DayResult> {
    const wc = { x: SPOT.wc[0], y: 1.15, z: SPOT.wc[1] };
    a.jump();
    await this.say(a, this.line(T.NAZI_WIN), true);
    await this.wait(0.4);
    this.world.focus = wc;
    this.current = null;
    this.ui.hideBubble();
    if (!atDoor) await a.walk([[2.6, -3.7], SPOT.wc], 5);
    else await this.wait(0.5);
    this.world.setDoor(true);
    sfx.door();
    await this.wait(0.3);
    a.mesh.visible = false;
    this.world.setDoor(false);
    await this.wait(0.5);
    sfx.gurgle();
    this.world.rattle(0.5);
    await this.wait(0.8);
    sfx.fart(1.5);
    this.world.rattle(1.2);
    this.world.shake(0.06);
    await this.wait(0.9);
    sfx.boom();
    this.world.blowDoor();
    await this.wait(1.3);
    a.mood = 'calm';
    a.mesh.visible = true;
    a.jump();
    this.world.popup('WUNDERBAR!', { x: a.x - 0.4, y: 2.2, z: a.z }, '#ffd25e', 16);
    this.world.emit('heart', { x: a.x, y: 1.8, z: a.z }, 10, 1, 0.2, 0.5);
    await this.wait(2);
    return 'poo';
  }
}
