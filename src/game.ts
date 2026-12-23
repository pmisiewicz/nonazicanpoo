import * as art from './art';
import { sfx } from './audio';
import { drawCharacter, innocentLook, naziLook, type Look, type Role } from './characters';
import * as D from './data';
import { T, lang, switchLang } from './i18n';
import { pick, rand, shuffle } from './pixels';
import type { UI } from './ui';
import { SPOT, type Actor, type World } from './world';

type DayResult = 'ok' | 'poo' | 'fired';

export class Game {
  private timers: { t: number; r: () => void }[] = [];
  private visits = new Set<Promise<void>>();
  /** Ancymon, któremu aktualnie burczy. */
  private gassy: Actor | null = null;
  private gasT = 0;
  private current: Actor | null = null;
  private day = 0;
  private stars = 3;
  private money = 0;
  private bank = 0;
  private caught = 0;

  constructor(private readonly world: World, private readonly ui: UI) {
    ui.onTalk = (t) => {
      if (this.current) this.current.talking = t;
    };
  }

  private wait(sec: number): Promise<void> {
    return new Promise((r) => this.timers.push({ t: sec, r }));
  }

  update(dt: number): void {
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
  private get cfg(): D.Day {
    return D.DAYS[this.day];
  }
  private head(a: Actor) {
    // z boku, żeby napis nie zasłaniał wąsika
    return { x: a.x + (Math.random() < 0.5 ? -1 : 1) * rand(0.6, 0.75), y: a.height * 0.72, z: a.z + 0.15 };
  }
  private fart(a: Actor): void {
    sfx.fart();
    a.twitch(0.7);
    this.world.fart(a);
    this.world.popup(pick(T.farts), { ...this.head(a), y: a.height * 0.45 }, '#c5ec8a', 12);
  }
  private gurgle(a: Actor): void {
    sfx.gurgle();
    a.twitch(1.1);
    this.world.popup(pick(T.gurgles), { ...this.head(a), y: a.height * 0.5 }, '#ffb85c', 12);
  }

  // ---------- pętla kampanii ----------
  async run(): Promise<void> {
    await this.title();
    for (;;) {
      this.day = 0;
      this.bank = 0;
      this.caught = 0;
      while (this.day < D.DAYS.length) {
        await this.intro();
        const caughtBefore = this.caught;
        const res = await this.playDay();
        if (res === 'ok') {
          this.bank = this.money;
          await this.summary();
          this.day++;
        } else {
          this.caught = caughtBefore;
          await this.lost(res);
        }
      }
      await this.won();
    }
  }

  private portrait(look: Look, mood: 'idle' | 'butt', k = 1): HTMLCanvasElement {
    return this.ui.img(
      drawCharacter(look, { view: 'front', step: 0, arms: mood, turn: 0, mouth: mood === 'butt' ? 'grit' : 'smile', blink: false, sweat: mood === 'butt' }),
      k,
    );
  }

  private titleFooter(): HTMLElement {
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

  private async title(): Promise<void> {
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
    await this.ui.card(
      [
        logo,
        this.ui.label(
          T.help,
          { size: 11, align: 'center', maxW: this.ui.maxText(innerHeight < 500 ? 420 : 230) },
        ),
        this.ui.label(matchMedia('(pointer: coarse)').matches ? T.controlsTouch : T.controlsMouse, { size: 10, color: '#a0708f', align: 'center' }),
      ],
      T.start,
      'title',
      this.titleFooter(),
    );
  }

  private async intro(): Promise<void> {
    this.reset();
    this.stars = 3;
    this.money = this.bank;
    this.ui.hud(this.day + 1, this.stars, this.money);
    await this.ui.card(
      [
        this.ui.label(T.DAYS[this.day].title, { size: 16, color: '#d8487a', align: 'center', maxW: this.ui.maxText(230) }),
        this.ui.label(T.DAYS[this.day].memo, { size: 11, align: 'center', maxW: this.ui.maxText(250) }),
        this.ui.label(T.boss, { size: 10, color: '#a0708f' }),
      ],
      T.toWork,
    );
  }

  private async summary(): Promise<void> {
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
      this.day + 1 < D.DAYS.length ? T.nextDay : T.closeShop,
    );
  }

  private async lost(why: 'poo' | 'fired'): Promise<void> {
    if (why === 'fired') sfx.bad();
    await this.ui.card(
      why === 'poo'
        ? [
            this.ui.label(T.lost, { size: 20, color: '#d8487a' }),
            this.ui.img(art.drawFx('poo'), 3),
            this.ui.label(T.lostText, { size: 11, align: 'center' }),
          ]
        : [
            this.ui.label(T.fired, { size: 20, color: '#d8487a' }),
            this.portrait(innocentLook('kierownik', false), 'idle', 0.75),
            this.ui.label(T.firedText, { size: 11, align: 'center' }),
          ],
      T.retry,
    );
  }

  private async won(): Promise<void> {
    this.reset();
    sfx.fanfare();
    await this.ui.card(
      [
        this.ui.label(T.won, { size: 22, color: '#ffd25e', outline: '#4a2545' }),
        this.portrait(naziLook('uniform', 5), 'butt'),
        this.ui.label(
          T.wonText(T.money(this.money), this.caught),
          { size: 11, align: 'center' },
        ),
      ],
      T.again,
    );
  }

  private reset(): void {
    this.timers = [];
    this.visits.clear();
    this.gassy = this.current = null;
    this.ui.reset();
    this.world.reset();
  }

  // ---------- jeden dzień ----------
  private plan(): D.Kind[] {
    const [first, ...rest] = this.cfg.plan;
    const isNazi = (k: D.Kind) => k.startsWith('nazi');
    let best = [first, ...rest];
    if (this.day === 0) return best;
    for (let i = 0; i < 60; i++) {
      const p = [first, ...shuffle(rest)];
      if (!p.some((k, j) => j > 0 && isNazi(k) && isNazi(p[j - 1]))) return p;
      best = p;
    }
    return best;
  }

  private async playDay(): Promise<DayResult> {
    // pierwszy sikający to zawsze uczciwy sobowtór przebrania dnia
    let doubleShown = this.day === 0;
    let bossSeen = false;
    const known = D.DAYS.slice(1, this.day + 1).map((d) => d.disguise).filter((r) => r !== 'kierownik');
    for (const kind of this.plan()) {
      await this.wait(0.35);
      let res: DayResult;
      if (kind.startsWith('nazi')) {
        const older = D.DAYS.slice(0, this.day).map((d) => d.disguise);
        const role = older.length && Math.random() < 0.25 ? pick(older) : this.cfg.disguise;
        res = await this.serveNazi(kind, role);
      } else {
        let role: Role = Math.random() < 0.45 && known.length ? pick(known) : pick(['pan', 'studentka'] as const);
        if (kind === 'pee' && !doubleShown && !(this.cfg.disguise === 'kierownik' && bossSeen)) {
          role = this.cfg.disguise;
          doubleShown = true;
          bossSeen = role === 'kierownik';
        }
        res = await this.serveInnocent(kind, role);
      }
      if (res !== 'ok') return res;
    }
    await Promise.all(this.visits);
    await this.wait(1.2);
    return 'ok';
  }

  private async enter(look: Look): Promise<Actor> {
    const a = this.world.spawn(look);
    this.current = a;
    a.onStep = () => sfx.step();
    sfx.bell();
    return a;
  }
  private toCounter(a: Actor, speed = 3.4): Promise<void> {
    return a.walk([[0.45, -5.5], SPOT.counter], speed);
  }
  private leave(a: Actor, speed = 3): Promise<void> {
    if (this.current === a) this.current = null;
    this.ui.hideBubble();
    return a.walk([[-0.95, -3.7], [-0.8, -7], [0.1, SPOT.spawn[1]]], speed).then(() => {
      if (this.gassy === a) this.gassy = null;
      a.remove();
    });
  }
  private say(a: Actor, line: string, nazi = false): Promise<void> {
    // pod przebraniem zawsze słychać trochę basu
    const base = D.PITCH[a.look.role];
    return this.ui.say(T.NAMES[a.look.role], line, nazi ? 150 + (base - 150) * 0.45 : base);
  }
  private async refuse(): Promise<void> {
    await this.ui.say(T.you, pick(T.REFUSALS), 260, true);
    await this.wait(0.55);
  }
  private loseStar(a: Actor): DayResult {
    this.stars--;
    sfx.bad();
    this.world.popup(T.minusStar, { x: a.x, y: a.height + 0.1, z: a.z + 0.2 }, '#ff7f8f');
    this.ui.hud(this.day + 1, this.stars, this.money);
    return this.stars <= 0 ? 'fired' : 'ok';
  }
  private earn(n: number, a: Actor): void {
    this.money += n;
    this.world.popup(`+${T.money(n)}`, { x: a.x + 0.3, y: a.height * 0.8, z: a.z + 0.3 }, '#ffd25e');
    this.world.emit('coin', { x: -0.9, y: 1.3, z: -1.4 }, 6, 1, 0.13);
    this.ui.hud(this.day + 1, this.stars, this.money);
  }

  /** Kasowanie całych zakupów jednym kliknięciem. */
  private async sale(a: Actor, items: art.Item[], line: string, nazi: boolean): Promise<{ sold: boolean; res: DayResult }> {
    this.world.showItems(items.map((i) => i.id));
    await this.say(a, line, nazi);
    const total = items.reduce((s, i) => s + i.price, 0);
    const c = await this.ui.choose(
      [{ label: T.sell(T.money(total)), tone: 'yes' }, { label: T.refuseSale, tone: 'no' }],
      this.cfg.patience,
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
    await this.say(a, pick(T.SHOP_REFUSED), nazi);
    await this.wait(0.7);
    return { sold: false, res };
  }

  private basket(from: art.Item[], min: number, max: number): art.Item[] {
    return shuffle(from).slice(0, Math.floor(rand(min, max + 1)));
  }
  private lines(set: Record<'any' | Role, string[]>, role: Role): string {
    const own = set[role];
    return pick(own.length && Math.random() < 0.75 ? own : set.any);
  }

  // ---------- uczciwi ----------
  private async serveInnocent(kind: D.Kind, role: Role): Promise<DayResult> {
    const odd = Math.random() < this.cfg.decoy;
    const rumble = odd && Math.random() < 0.3;
    const a = await this.enter(innocentLook(role, odd && !rumble));
    if (kind === 'pee') a.mood = 'pee';
    await this.toCounter(a);

    if (kind === 'shop') {
      const mix = Math.random() < 0.2 ? [...art.GROCERIES, art.TOILETRIES[0]] : art.GROCERIES;
      const { sold, res } = await this.sale(a, this.basket(mix, 2, 4), this.lines(T.SHOP_LINES, role), false);
      if (res !== 'ok') return res;
      if (sold) {
        await this.say(a, pick(T.SHOP_THANKS));
        await this.wait(0.35);
      }
      void this.leave(a);
      return 'ok';
    }

    await this.say(a, this.lines(T.PEE_LINES, role));
    if (rumble) {
      this.gurgle(a);
      await this.wait(0.9);
      await this.say(a, T.hungry);
    }
    const c = await this.askLoop(a, () => this.lines(T.PEE_SURE, role), false);
    if (c === 'let') {
      a.jump();
      void this.say(a, pick(T.PEE_THANKS));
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
      sfx.piddle();
      this.world.popup('PSSSS…', { x: a.x, y: 0.9, z: a.z + 0.2 }, '#ffe873');
      await this.say(a, pick(T.PEE_ACCIDENT));
      let last = a.z;
      a.onStep = () => {
        sfx.step();
        if (last - a.z > 0.5) {
          last = a.z;
          this.world.puddle(a.x, a.z + 0.2);
        }
      };
    }
    a.mood = 'calm';
    await this.wait(0.7);
    const gone = this.leave(a, 4);
    if (res !== 'ok') await gone;
    return res;
  }

  /** Uczciwa wizyta w toalecie, toczy się w tle. */
  private async visit(a: Actor, inside: () => void): Promise<void> {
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

  private async askLoop(a: Actor, sure: () => string, nazi: boolean): Promise<'let' | 'refuse' | 'timeout'> {
    let asks = 2;
    for (;;) {
      const c = await this.ui.choose(
        [
          { label: T.letIn, tone: 'yes' },
          { label: T.refuse, tone: 'no' },
          ...(asks > 0 ? [{ label: T.ASK_SURE, tone: 'ask' as const }] : []),
        ],
        this.cfg.patience,
      );
      if (c === 0) return 'let';
      if (c === 1) return 'refuse';
      if (c === -1) return 'timeout';
      asks--;
      await this.ui.say(T.you, T.ASK_SURE, 260, true);
      await this.wait(0.3);
      if (nazi) {
        this.gurgle(a);
        await this.wait(0.35);
      }
      await this.say(a, sure(), nazi);
    }
  }

  // ---------- ancymon ----------
  private async serveNazi(kind: D.Kind, role: Role): Promise<DayResult> {
    const lines = T.NAZI[role]!;
    const a = await this.enter(naziLook(role, this.cfg.tells));
    const honest = kind === 'naziBuy';
    if (!honest) {
      a.mood = 'poo';
      this.gassy = a;
      this.gasT = rand(0.8, 1.8);
    }
    await this.toCounter(a, 3.1);

    if (kind !== 'naziAsk') {
      const { sold, res } = await this.sale(a, this.basket(art.TOILETRIES, 1, 3), pick(honest ? T.NAZI_BUY : T.NAZI_TRICK_BUY), true);
      if (res !== 'ok') return res;
      if (honest || !sold) {
        if (sold) {
          await this.say(a, pick(T.NAZI_BUY_THANKS), true);
          await this.wait(0.5);
        }
        void this.leave(a);
        return 'ok';
      }
    }

    const haggles = shuffle(lines.haggle).slice(0, Math.random() < 0.5 ? 1 : 2);
    const sures = shuffle(lines.sure);
    let line = kind === 'naziTrick' ? pick(T.NAZI_TRICK_ASK) : pick(lines.ask);
    let n = 0;
    for (;;) {
      await this.say(a, line, true);
      const c = await this.askLoop(a, () => sures[n++ % sures.length], true);
      if (c !== 'refuse') return this.disaster(a);
      await this.refuse();
      const next = haggles.shift();
      if (!next) break;
      this.fart(a);
      line = next;
    }
    this.caught++;
    sfx.good();
    this.world.popup(T.stopped, { x: 0, y: 2.05, z: a.z + 0.3 }, '#b8f2a6', 14);
    this.earn(20, a);
    await this.say(a, pick(T.NAZI_LEAVE), true);
    await this.wait(0.6);
    void this.leave(a, 2.4);
    return 'ok';
  }

  /** Nazi robi dwójkę. Wszystko stracone. */
  private async disaster(a: Actor): Promise<DayResult> {
    const wc = { x: SPOT.wc[0], y: 1.15, z: SPOT.wc[1] };
    a.jump();
    await this.say(a, pick(T.NAZI_WIN), true);
    await this.wait(0.4);
    this.world.focus = wc;
    this.current = null;
    this.ui.hideBubble();
    await a.walk([[2.6, -3.7], SPOT.wc], 5);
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
