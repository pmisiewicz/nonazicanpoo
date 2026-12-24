import * as art from './art';
import { musicRate, sfx } from './audio';
import { drawCharacter, innocentLook, naziLook, type Look, type Role } from './characters';
import { edekLook } from './data';
import type { DayResult, Game } from './game';
import { T } from './i18n';
import { pick, rand, shuffle } from './pixels';
import { SPOT, type Actor } from './world';

/** Numery popisowe ancymona. Każdy kończy się krótką akcją gracza. */
export class Stunts {
  constructor(private readonly g: Game) {}

  /** Seria szybkich kliknięć w cel. */
  private mash(o: { at: () => { x: number; y: number } | null; label: string; hint: string; hits: number; sec: number; size?: number; alive?: () => boolean; onHit?: (n: number) => void }): Promise<boolean> {
    const { ui } = this.g;
    return new Promise((resolve) => {
      let n = 0;
      let left = o.sec;
      let over = false;
      const end = (ok: boolean) => {
        if (over) return;
        over = true;
        off();
        ui.meter(null);
        resolve(ok);
      };
      const off = ui.target({
        at: o.at, size: o.size ?? 50, label: o.label, progress: () => n / o.hits,
        onHit: () => {
          if (over) return;
          n++;
          o.onHit?.(n);
          if (n >= o.hits) end(true);
        },
      });
      this.g.ticker((dt) => {
        if (over) return false;
        if (o.alive && !o.alive()) {
          end(false);
          return false;
        }
        left -= dt;
        ui.meter(o.hint, left / o.sec);
        if (left <= 0) end(false);
        return !over;
      });
    });
  }
  private spot(a: Actor, k = 0.55) {
    return () => (a.mesh.visible ? this.g.world.project(a.x, a.height * k, a.z) : null);
  }

  // ---------- kradzież ----------
  async theft(role: Role): Promise<DayResult> {
    const { g } = this;
    const { world } = g;
    const a = g.enter(naziLook(role, g.cfg.tells), true);
    const loot = shuffle(art.TOILETRIES).slice(0, 3);
    const value = loot.reduce((s, i) => s + i.price, 0);
    await a.walk([[0.7, -5.4], [1.45, -5.1]], 3.4);
    await g.say(a, g.line(T.THEFT_START), true);
    for (const i of loot) {
      const m = world.prop(art.drawItem(i.id), 0.4, a.x + 0.5, 1.3, a.z + 0.1);
      sfx.catch();
      await g.tween(0.28, (k) => {
        m.position.x = a.x + 0.5 * (1 - k);
        m.position.y = 1.3 - 0.5 * k;
        m.scale.setScalar(0.4 * (1 - k * 0.6));
      });
      world.dropProp(m);
    }
    g.ui.hideBubble();
    world.popup(T.theftAlarm, { x: 0, y: 2.1, z: -4 }, '#ff7f8f', 15);
    sfx.bad();
    const slow = g.has('mirror') ? 0.62 : 1;
    // z torby wypadają dowody
    let drip = 0;
    g.ticker((dt) => {
      if (!a.moving) return false;
      drip -= dt;
      if (drip <= 0) {
        drip = 0.35;
        world.emit('roll', { x: a.x, y: 0.8, z: a.z }, 1, 0.8, 0.2, 5);
      }
      return true;
    });
    const run = a.walk([[-1.2, -4.4], [-0.95, -5.6], [0.1, SPOT.spawn[1]]], 2.3 * slow).then(() => false);
    const got = await Promise.race([
      run,
      this.mash({ at: this.spot(a), label: T.actStop, hint: T.theftHint, hits: 3, sec: 5.5 / slow, alive: () => a.moving, onHit: () => { a.twitch(0.5); a.jump(); world.shake(0.04); world.emit('roll', { x: a.x, y: 1.1, z: a.z + 0.1 }, 3, 1.3, 0.2, 5); } }),
    ]);
    g.ui.reset();
    if (got) {
      a.cancel();
      a.jump();
      for (const i of loot) world.emit('star', { x: a.x, y: 1, z: a.z }, 2, 1, 0.15), void i;
      sfx.good();
      g.earn(value, a);
      await g.say(a, g.line(T.THEFT_CAUGHT), true);
      await g.wait(0.6);
      g.stopped(a);
      g.sendAway(a, 4);
    } else {
      a.remove();
      g.current = null;
      g.pay(value);
      await g.boss(g.line(T.THEFT_LOST));
    }
    return 'ok';
  }

  // ---------- demolka ----------
  async rage(a: Actor): Promise<DayResult> {
    const { g } = this;
    const { world, ui } = g;
    a.mood = 'calm';
    await g.say(a, g.line(T.RAGE_START), true);
    ui.hideBubble();
    g.duck(true);
    await a.walk([[1.3, -4.9]], 4.4);
    const jars = 8;
    let saved = 0;
    let done = 0;
    const w = Math.min(1.5, world.halfWidth(-3) * 0.8);
    ui.meter(T.rageHint, 1);
    for (let i = 0; i < jars; i++) {
      const x0 = rand(-w, w);
      const m = world.prop(art.drawItem(pick(art.GROCERIES).id), 0.42, a.x, 1.6, a.z);
      a.twitch(0.35);
      sfx.catch();
      let live = true;
      const off = ui.target({
        at: () => world.project(m.position.x, m.position.y, m.position.z), size: 34, label: '',
        onHit: () => {
          if (!live) return;
          live = false;
          off();
          saved++;
          done++;
          sfx.catch();
          world.emit('star', m.position, 4, 1, 0.14);
          world.dropProp(m);
        },
      });
      void g.tween(1.75, (k) => {
        if (!live) return;
        m.position.set(a.x + (x0 - a.x) * k, 1.6 + Math.sin(Math.min(1, k * 1.05) * Math.PI) * 1.1 - k * 1.3, a.z + (-3 - a.z) * k);
        m.rotation.z = k * 9;
      }).then(() => {
        if (!live) return;
        live = false;
        off();
        done++;
        sfx.crash();
        world.emit('puddle', { ...m.position, y: 0.3 }, 5, 1.2, 0.2, 5);
        world.popup(T.smash, { x: m.position.x, y: 0.9, z: -3 }, '#ffb85c', 13);
        world.dropProp(m);
      });
      await g.wait(g.day > 4 ? 0.52 : 0.68);
    }
    while (done < jars) await g.wait(0.1);
    ui.meter(null);
    g.duck(false);
    const lost = jars - saved;
    if (saved) g.earn(saved * 3, a);
    if (lost) g.pay(lost * 4);
    await g.boss((lost <= 2 ? T.rageGood : T.rageBad)(saved, jars));
    g.sendAway(a, 3.6);
    return 'ok';
  }

  // ---------- porzucona paczka ----------
  async parcel(role: Role): Promise<DayResult> {
    const { g } = this;
    const { world } = g;
    const inside = pick(['clock', 'stew', 'self'] as const);
    if (inside === 'self') {
      // nikt nie wchodzi, paczka przychodzi sama
      sfx.bell();
      await g.wait(0.8);
      await g.boss(g.line(T.PARCEL_NOBODY));
    } else {
      const a = g.enter(naziLook(role, g.cfg.tells), true);
      await g.toCounter(a, 3.6);
      await g.say(a, g.line(T.PARCEL_START), true);
      await g.wait(0.5);
      g.sendAway(a, 4.6);
    }
    const box = world.prop(art.drawItem('paczka'), 0.62, 0, 1.22, -1.5);
    let t = 0;
    let push = 0;
    let gone = false;
    g.ticker((dt) => {
      if (gone) return false;
      const was = Math.floor(t * 4);
      t += dt;
      if (Math.floor(t * 4) !== was) sfx.tick();
      push = Math.max(0, push - dt * 0.12);
      box.position.x = push + Math.sin(t * 50) * 0.012;
      return true;
    });
    await g.wait(0.9);
    const span = Math.min(1.1, world.halfWidth(-1.5) * 0.8);
    const ok = await this.mash({
      at: () => world.project(box.position.x, 1.22, -1.5), label: T.actPush, hint: T.parcelHint, hits: 9, sec: 5,
      onHit: () => { push += span / 9; world.shake(0.04); world.emit('puff', { x: box.position.x - 0.25, y: 1, z: -1.45 }, 2, 0.5, 0.16, 0); },
    });
    gone = true;
    if (ok) {
      const x = box.position.x;
      await g.tween(0.5, (k) => {
        box.position.set(x + k * 1.6, 1.22 + Math.sin(k * Math.PI) * 0.5 - k * 1.2, -1.5 - k * 2.4);
        box.rotation.z = -k * 6;
      });
    }
    const at = { ...box.position, y: ok ? 0.5 : 1.3 };
    world.dropProp(box);
    sfx.boom();
    world.shake(ok ? 0.08 : 0.2);
    world.emit(inside === 'stew' ? 'poo' : 'smoke', at, 16, 1.8, 0.28, 2);
    world.emit('star', at, 10, 2, 0.18);
    await g.wait(0.8);
    if (inside === 'self') {
      const a = g.enter(naziLook(role, g.cfg.tells), true);
      a.mesh.position.set(ok ? 1 : 0, 0, SPOT.counter[1] - (ok ? 1.2 : 0));
      a.jump();
      await g.say(a, g.line(T.PARCEL_SELF), true);
      await g.refuse();
      g.stopped(a);
      g.sendAway(a, 3.6);
    } else await g.boss(inside === 'clock' ? T.parcelClock : T.parcelStew);
    if (ok) {
      g.earn(15);
      return 'ok';
    }
    return g.loseStar();
  }

  // ---------- bójka na dorsza ----------
  async fight(role: Role): Promise<DayResult> {
    const { g } = this;
    const { world } = g;
    const v = g.enter(innocentLook(pick(['pan', 'sanepid', 'hydraulik'] as const), false));
    await v.walk([[0.2, -5.5], [-0.5, SPOT.counter[1]]], 3.4);
    await g.say(v, g.line(T.FIGHT_VICTIM));
    const a = g.enter(naziLook(role, g.cfg.tells), true);
    await a.walk([[0.9, -5], [0.55, SPOT.counter[1] + 0.05]], 5);
    await g.say(a, g.line(T.FIGHT_START), true);
    g.ui.hideBubble();
    const cod = world.prop(art.drawItem('ryba'), 0.75, 0.2, 1.35, -2.55);
    let t = 0;
    let on = true;
    let shove = 0;
    let apart = 0;
    const reach = Math.max(0.2, Math.min(1.25, world.halfWidth(-2.7) * 0.86) - 0.55);
    g.ticker((dt) => {
      if (!on) return false;
      shove = Math.max(0, shove - dt * 6);
      a.mesh.position.x = 0.55 + apart * reach + shove * 0.14;
      v.mesh.position.x = -0.5 - apart * reach * 0.6 - shove * 0.08;
      const was = Math.floor(t / 0.42);
      t += dt;
      const k = (t % 0.42) / 0.42;
      cod.rotation.z = -1.1 + Math.sin(k * Math.PI) * 1.9;
      cod.position.x = 0.35 + apart * reach - Math.sin(k * Math.PI) * 0.55;
      if (Math.floor(t / 0.42) !== was) {
        sfx.slap();
        v.twitch(0.3);
        world.emit('star', { x: -0.4, y: 1.45, z: -2.5 }, 2, 1.1, 0.14);
        if (!apart && Math.random() < 0.4) world.popup(pick(T.slaps), { x: rand(-0.9, 0.5), y: 1.9, z: -2.4 }, '#8ad0ff', 13);
      }
      return true;
    });
    const ok = await this.mash({
      at: () => world.project(0.15, 1.15, -2.6), label: T.actSplit, hint: T.fightHint, size: 82, hits: 11, sec: 5.5,
      onHit: (n) => {
        // każde kliknięcie rozpycha ich coraz dalej
        shove = 1;
        apart = n / 11;
        a.twitch(0.35);
        world.shake(0.05);
        world.emit('star', { x: 0.1, y: 1.3, z: -2.45 }, 4, 1.7, 0.16);
        if (n % 3 === 1) world.popup(pick(T.shoves), { x: rand(-0.3, 0.3), y: 1.75, z: -2.4 }, '#ffe99a', 14);
      },
    });
    on = false;
    world.dropProp(cod);
    if (ok) {
      sfx.good();
      a.jump();
      await g.say(a, g.line(T.FIGHT_CAUGHT), true);
      g.stopped(a);
      g.sendAway(a, 5);
      g.earn(25, v);
      await g.say(v, g.line(T.FIGHT_THANKS));
      await g.wait(0.4);
      void g.leave(v);
      return 'ok';
    }
    v.sad = true;
    const hat = world.prop(art.drawItem('ryba'), 0.6, v.x, v.height + 0.05, v.z + 0.05);
    g.sendAway(a, 4.5);
    g.current = v;
    const res = g.loseStar(v);
    await g.say(v, g.line(T.FIGHT_LOST));
    const gone = g.leave(v, 3.4);
    g.ticker(() => {
      hat.position.set(v.x, v.height + 0.05, v.z + 0.03);
      if (v.moving) return true;
      world.dropProp(hat);
      return false;
    });
    if (res !== 'ok') await gone;
    return res;
  }

  // ---------- skradanie bokiem do WC ----------
  /** Toczy się w tle, podczas obsługi zwykłego klienta. */
  sneak(role: Role): { end: Promise<'caught' | 'reached'>; actor: Actor } {
    const { g } = this;
    const { world, ui } = g;
    const a = world.spawn(naziLook(role, Math.max(3, g.cfg.tells)));
    a.sneaky = true;
    a.mood = 'hold';
    a.mesh.position.set(-3.7, 0, -4.9);
    let steps = 0;
    let nextBark = 1.6;
    a.onStep = () => {
      sfx.tiptoe();
      if (++steps % 7 === 3) world.popup(pick(T.tiptoe), { x: a.x, y: 2.15, z: a.z }, '#e6d9ff', 18);
    };
    const end = new Promise<'caught' | 'reached'>((resolve) => {
      let over = false;
      const off = ui.target({
        at: this.spot(a, 0.5), size: 60, label: T.sneakLabel, ghost: true,
        onHit: () => {
          if (over) return;
          over = true;
          off();
          if (world.follow === a) world.follow = null;
          a.cancel();
          a.sneaky = false;
          a.mood = 'poo';
          a.jump();
          a.onStep = () => sfx.step();
          sfx.good();
          g.fart(a);
          world.popup(g.line(T.SNEAK_CAUGHT), { x: Math.max(-0.9, Math.min(0.9, a.x)), y: 2.25, z: -4.2 }, '#ffd25e', 12);
          g.stopped(a);
          g.earn(15, a);
          g.sendAway(a, 4.4);
          resolve('caught');
        },
      });
      // w wąskim kadrze kamera w ostatniej chwili zerka za nim
      g.ticker((dt) => {
        if (over) return false;
        // Helmut zawsze wyczuje skradacza
        if (g.has('dog') && (nextBark -= dt) <= 0) {
          nextBark = 2.8;
          g.bark();
        }
        if (world.narrow && a.x > 1.5 && !world.follow) world.follow = a;
        return true;
      });
      void a.walk([[3.3, -4.9], SPOT.wc], g.has('mirror') ? 0.52 : 0.78).then(() => {
        if (over) return;
        over = true;
        off();
        world.follow = null;
        resolve('reached');
      });
    });
    return { end, actor: a };
  }

  // ---------- ciemność ----------
  async blackout(role: Role): Promise<DayResult> {
    const { g } = this;
    const { world, ui } = g;
    await g.away;
    await g.wait(0.4);
    sfx.power();
    world.focus = { x: world.narrow ? 2.1 : 1.3, y: 1.15, z: -5 };
    ui.dark(true);
    await g.boss(g.line(T.BLACKOUT_START));
    ui.meter(T.blackoutHint, 1);
    const a = world.spawn(naziLook(role, 4));
    a.mood = 'poo';
    a.sneaky = true;
    a.mesh.position.set(-0.7, 0, -8);
    a.onStep = () => sfx.tiptoe();
    let t = 0;
    let over = false;
    const caught = await new Promise<boolean>((resolve) => {
      const off = ui.target({
        at: this.spot(a, 0.5), size: 52, label: T.sneakLabel, ghost: true,
        onHit: () => {
          if (over) return;
          over = true;
          off();
          resolve(true);
        },
      });
      g.ticker((dt) => {
        if (over) return false;
        const was = Math.floor(t / 1.5);
        t += dt;
        ui.meter(T.blackoutHint, 1 - t / 8.5);
        // co jakiś czas błysną oczy
        ui.eyes(t % 1.5 < 0.45 ? world.project(a.x, a.height * 0.7, a.z) : null);
        if (Math.floor(t / 1.5) !== was) sfx.fart(0.6);
        return true;
      });
      void a.walk([[-0.4, -6.4], [1, -5.3], [2.4, -4.3], SPOT.wc], g.has('mirror') ? 0.72 : 0.95).then(() => {
        if (over) return;
        over = true;
        off();
        resolve(false);
      });
    });
    ui.meter(null);
    ui.eyes(null);
    ui.dark(false);
    sfx.catch();
    a.sneaky = false;
    if (!caught) {
      if (await g.lockSaves(a)) return 'ok';
      return g.disaster(a, true);
    }
    a.cancel();
    a.jump();
    sfx.good();
    g.current = a;
    await g.say(a, g.line(T.BLACKOUT_CAUGHT), true);
    g.earn(30, a);
    g.stopped(a);
    await g.wait(0.4);
    world.focus = null;
    g.sendAway(a, 4);
    await g.wait(0.6);
    return 'ok';
  }

  /** Tygrys z zatkaną lufą wylatuje w powietrze. */
  private async explode(tank: ReturnType<Game['world']['prop']>, done: () => void): Promise<void> {
    const { g } = this;
    const { world, ui } = g;
    const at = { x: 0, y: 1.1, z: tank.position.z + 0.3 };
    world.focus = { x: 0, y: 1.3, z: -6 };
    for (let i = 0; i < 5; i++) {
      sfx.tick();
      world.emit('smoke', at, 4, 1, 0.4, -0.3);
      world.shake(0.03 + i * 0.015);
      await g.wait(0.42 - i * 0.06);
    }
    ui.flash();
    sfx.boom();
    sfx.crash();
    sfx.shot();
    world.shake(0.65);
    done();
    world.dropProp(tank);
    world.emit('star', at, 40, 4.6, 0.4, 3);
    world.emit('smoke', at, 40, 3, 0.9, -0.3);
    world.emit('rubble', at, 30, 4.4, 0.35, 5);
    world.emit('roll', at, 26, 4, 0.32, 5);
    world.popup(T.kaboom, { x: 0, y: 1.7, z: -4 }, '#ffd25e', 30);
    const scorch = world.prop(art.wreckTex('scorch'), 0.5, 0, 0.12, at.z - 0.25);
    scorch.scale.x = 2.9;
    // szczątki i papier lecą na wszystkie strony
    const bits = [art.wreckTex('turret'), art.wreckTex('wheel'), art.wreckTex('wheel'), ...Array.from({ length: 6 }, () => art.drawItem('papier'))];
    await Promise.all(bits.map((cv, i) => {
      const m = world.prop(cv, i === 0 ? 1.1 : i < 3 ? 0.6 : 0.4, 0, 1, at.z);
      const dx = i === 0 ? -0.7 : rand(-2.6, 2.6);
      const up = i === 0 ? 3.4 : rand(1.4, 2.8);
      return g.tween(i === 0 ? 1.7 : rand(1, 1.5), (k) => {
        m.position.set(dx * k, 1 + Math.sin(k * Math.PI) * up - k * 0.9, at.z + k * (i % 2 ? 1.2 : -0.6));
        m.rotation.z = k * (i % 2 ? 9 : -7);
      }).then(() => {
        if (i > 2) sfx.crash();
        world.dropProp(m);
      });
    }));
    await g.wait(0.5);
  }

  /** Wal ancymona bagietką w wyskakującą głowę; pudła przybliżają czołg do lady. */
  private async whack(tank: ReturnType<Game['world']['prop']>, hit: () => void, ease: number): Promise<boolean> {
    const { g } = this;
    const { world, ui } = g;
    const bust = (look: Look, hurt: boolean): HTMLCanvasElement => {
      const cv = document.createElement('canvas');
      cv.width = 64;
      cv.height = 50;
      cv.getContext('2d')!.drawImage(drawCharacter(look, { view: 'front', step: 0, arms: 'idle', turn: 0, mouth: hurt ? 'grit' : 'smile', blink: false, sweat: hurt }), 0, 0);
      return cv;
    };
    const nazi = naziLook('uniform', 5);
    const edek = edekLook();
    const faces = { nazi: [bust(nazi, false), bust(nazi, true)], edek: [bust(edek, false), bust(edek, true)] };
    // klapy: przesunięcie od środka czołgu i wysokość
    const holes = [[0, 2.15], [-0.95, 1.62], [0.95, 1.62], [-0.55, 0.95], [0.62, 0.9]];
    const need = 9;
    const [far, near] = [-6.3, -3.4];
    let hits = 0;
    let popped = 0;
    let lastHole = -1;
    let z = far;
    let running = true;
    g.ticker((dt) => {
      if (!running) return false;
      z += (dt * 0.13) / ease;
      if (z >= near) {
        z = far + 0.5;
        sfx.crash();
        sfx.engine();
        world.shake(0.3);
        world.popup(T.tankRam, { x: 0, y: 1.9, z: -2.6 }, '#ff7f8f', 13);
        hit();
      }
      tank.position.z += (z - tank.position.z) * Math.min(1, dt * 5);
      return true;
    });
    while (hits < need && g.stars > 0) {
      ui.meter(T.tankPhase2, hits / need);
      const decoy = popped > 1 && Math.random() < 0.24;
      popped++;
      let h = Math.floor(Math.random() * holes.length);
      if (h === lastHole) h = (h + 1) % holes.length;
      lastHole = h;
      const [hx, hy] = holes[h];
      const [calm, hurt] = decoy ? faces.edek : faces.nazi;
      const m = world.prop(calm, 0.95, hx, hy, tank.position.z + 0.08);
      const w = m.scale.x;
      sfx.catch();
      let struck = false;
      let gone = false;
      const off = ui.target({
        at: () => (struck ? null : world.project(hx, hy + 0.1, tank.position.z + 0.08)), size: 56, label: '',
        progress: decoy ? undefined : () => hits / need,
        onHit: () => {
          if (struck || gone) return;
          struck = true;
          world.setPropTex(m, hurt);
          world.emit('star', { x: hx, y: hy + 0.2, z: tank.position.z + 0.2 }, 6, 1.6, 0.2);
          world.shake(0.06);
          if (decoy) {
            sfx.bad();
            z += 0.75;
            world.popup(g.line(T.EDEK_BONK), { x: hx, y: hy + 0.6, z: tank.position.z + 0.3 }, '#ff9f8a', 13);
          } else {
            hits++;
            sfx.slap();
            z = Math.max(far, z - 0.35);
            world.popup(pick(T.bonks), { x: hx, y: hy + 0.6, z: tank.position.z + 0.3 }, '#ffd25e', 15);
          }
          // bagietka spada na głowę
          const b = world.prop(art.drawItem('bagietka'), 0.8, hx + 0.35, hy + 0.5, tank.position.z + 0.25);
          void g.tween(0.22, (k) => { b.rotation.z = -1 + k * 2.1; b.position.x = hx + 0.35 - k * 0.3; }).then(() => world.dropProp(b));
        },
      });
      const up = Math.max(0.95, 1.3 - popped * 0.025) * ease;
      await g.tween(up, (k) => {
        // wysuwa się, chwilę sterczy i chowa
        const e = Math.min(1, k * 7, (1 - k) * 7);
        m.scale.set(w * (0.7 + 0.3 * e), 0.95 * Math.max(0.02, e), 1);
        m.position.set(hx, hy - 0.45 * (1 - e), tank.position.z + 0.08);
      });
      gone = true;
      off();
      world.dropProp(m);
      if (!struck && !decoy) z += 0.4;
      await g.wait(rand(0.12, 0.32));
    }
    running = false;
    ui.meter(null);
    if (g.stars <= 0) return false;
    sfx.good();
    const z0 = tank.position.z;
    await g.tween(0.7, (k) => { tank.position.z = z0 + (far - z0) * k; });
    return true;
  }

  // ---------- finał: czołg ----------
  async tank(): Promise<'won' | 'lost'> {
    const { g } = this;
    const { world, ui } = g;
    const name = T.NAMES.uniform;
    const talk = (l: string) => ui.say(name, l, 150);
    await g.away;
    ui.hideBubble();
    g.stars = 3;
    g.hud();
    musicRate(1.12);
    sfx.engine();
    world.shake(0.05);
    await g.boss(T.tankRumble);
    sfx.engine();
    world.shake(0.12);
    world.focus = { x: 0, y: 1.35, z: -8 };
    await g.wait(1.1);
    ui.hideBubble();
    sfx.boom();
    sfx.crash();
    world.shake(0.3);
    world.prop(art.holeTex(), 3.1, 0.2, 1.5, -10.93);
    world.emit('rubble', { x: 0.2, y: 1.6, z: -10.2 }, 40, 3.2, 0.4, 5);
    world.emit('smoke', { x: 0.2, y: 1, z: -9.6 }, 18, 1.6, 0.6, 0.2);
    const tank = world.prop(art.tankTex(false, false), 2.3, 0, 1.13, -10.5);
    const look = naziLook('uniform', 5);
    const faces = (['smile', 'open'] as const).map((mouth) => drawCharacter(look, { view: 'front', step: 0, arms: 'butt', turn: 0, mouth, blink: false, sweat: true }));
    const head = world.prop(faces[0], 1.5, 0, 2.15, -10.56);
    let life = 0;
    let shown = 0;
    let alive = true;
    let gone = false;
    g.ticker((dt) => {
      life += dt;
      const f = alive && Math.floor(life * 6) % 2;
      if (f !== shown) world.setPropTex(head, faces[(shown = Number(f))]);
      if (gone) return false;
      tank.position.y = 1.13 + (alive ? Math.sin(life * 28) * 0.012 : -0.06);
      head.position.set(tank.position.x, tank.position.y + 1.02, tank.position.z - 0.06);
      return true;
    });
    await g.tween(2, (k) => { tank.position.z = -10.5 + k * 4.2; });
    await talk(T.tankIntro);
    await g.wait(0.7);
    ui.hideBubble();

    // faza 1: ostrzał papierem
    let flying = 0;
    const hw = world.halfWidth(-1.6) * 0.7;
    const shots = 16;
    // po każdej przegranej ostrzał jest o 12% wolniejszy
    const ease = 1 + Math.min(3, g.tankLosses) * 0.12;
    const hit = () => {
      if (g.stars <= 0) return;
      if (g.spend('cactus')) {
        sfx.good();
        world.popup(T.cactusSaves, { x: 0, y: 1.9, z: -3 }, '#b8f2a6');
        return;
      }
      g.stars--;
      g.hud();
      sfx.slap();
      ui.splat();
      world.shake(0.08);
    };
    for (let i = 0; i < shots && g.stars > 0; i++) {
      ui.meter(T.tankPhase1, 1 - i / shots);
      sfx.shot();
      world.emit('smoke', { x: 0, y: 1.25, z: tank.position.z + 0.2 }, 3, 0.7, 0.25, 0);
      const m = world.prop(art.drawItem('papier'), 0.3, 0, 1.25, tank.position.z + 0.2);
      const [tx, ty] = [rand(-hw, hw), rand(1.35, 2.0)];
      let live = true;
      flying++;
      const off = ui.target({
        at: () => world.project(m.position.x, m.position.y, m.position.z), size: 52, label: '',
        onHit: () => {
          if (!live) return;
          live = false;
          flying--;
          off();
          sfx.catch();
          world.emit('roll', m.position, 3, 1.4, 0.16, 3);
          world.dropProp(m);
        },
      });
      const z0 = m.position.z;
      void g.tween(Math.max(1.35, 1.7 - i * 0.022) * ease, (k) => {
        if (!live) return;
        const e = k * k * 0.4 + k * 0.6;
        m.position.set(tx * e, 1.25 + (ty - 1.25) * e + Math.sin(k * Math.PI) * 0.35, z0 + (-1.5 - z0) * e);
        m.rotation.z = k * 12;
      }).then(() => {
        if (!live) return;
        live = false;
        flying--;
        off();
        world.dropProp(m);
        hit();
      });
      await g.wait(Math.max(0.52, 0.78 - i * 0.018) * ease);
    }
    while (flying > 0 && g.stars > 0) await g.wait(0.1);
    ui.meter(null);
    if (g.stars <= 0) return 'lost';

    // faza 2: ancymon wyskakuje z klap, a czołg podjeżdża
    await talk(T.tankWhack);
    await g.wait(0.5);
    ui.hideBubble();
    head.visible = false;
    if (!(await this.whack(tank, hit, ease))) return 'lost';
    head.visible = true;
    await g.wait(0.3);

    // faza 3: przepychacz w lufę
    await talk(T.tankMid);
    await g.wait(0.4);
    ui.hideBubble();
    let speed = 2.6;
    for (;;) {
      ui.meter(null);
      const ok = await ui.timingBar(T.actPlug, speed, 0.2);
      const pl = world.prop(art.drawItem('przepychacz'), 0.7, 0, 1.0, -1.5);
      await g.tween(0.45, (k) => {
        pl.position.set((ok ? 0 : 1.3) * k, 1 + Math.sin(k * Math.PI) * 0.6 + k * 0.25, -1.5 + (tank.position.z + 1.6) * k);
        pl.scale.setScalar(0.7);
        pl.rotation.z = ok ? 0 : k * 7;
      });
      world.dropProp(pl);
      if (ok) break;
      sfx.shot();
      hit();
      if (g.stars <= 0) return 'lost';
      world.popup(T.missed, { x: 0, y: 2, z: -4 }, '#ff7f8f', 14);
      speed += 0.3;
      await g.wait(0.4);
    }
    sfx.good();
    world.setPropTex(tank, art.tankTex(true, false));
    await g.wait(0.6);
    sfx.gurgle();
    await talk(T.tankPlugged);
    sfx.boom();
    world.shake(0.25);
    alive = false;
    world.setPropTex(tank, art.tankTex(true, true));
    world.emit('smoke', { x: 0, y: 1.6, z: -6 }, 26, 1.6, 0.7, -0.2);
    world.emit('roll', { x: 0, y: 1.8, z: -6 }, 24, 3, 0.3, 5);
    world.dropProp(head);
    await g.wait(0.9);
    ui.hideBubble();

    // na koniec ostatnia prośba, uciekające przyciski
    const a = world.spawn(look);
    g.current = a;
    a.mood = 'poo';
    a.onStep = () => sfx.step();
    a.mesh.position.set(0.9, 0, -5.6);
    world.focus = null;
    await a.walk([SPOT.counter], 2.2);
    g.gassy = a;
    g.gasT = 1.5;
    for (const plea of T.TANK_PLEAS) {
      await g.say(a, plea, true);
      const c = await ui.choose([{ label: T.letIn, tone: 'yes' }, { label: T.refuse, tone: 'no' }], 10.5, true);
      if (c !== 1) {
        if (!(await g.lockSaves(a, false))) {
          await g.disaster(a);
          return 'lost';
        }
        await a.walk([SPOT.counter], 3);
        continue;
      }
      await g.refuse();
      g.fart(a);
    }
    g.stopped(a);

    // zakończenie
    await g.say(a, T.endAsk, true);
    await g.wait(0.6);
    await g.boss(T.endReveal);
    await g.wait(0.7);
    await g.say(a, T.endBoom, true);
    await g.wait(0.9);
    ui.hideBubble();
    // odsuwa się na bok, żeby nie zasłaniać fajerwerków
    g.gassy = null;
    await a.walk([[-Math.min(1.4, world.halfWidth(-3.3) * 0.74), -3.3]], 2.6);
    await this.explode(tank, () => { gone = true; });
    world.focus = { x: 0.1, y: 1.2, z: -9 };
    g.gassy = a;
    g.gasT = 0.6;
    await a.walk([[-1.7 * Math.min(1, world.halfWidth(-5) / 2.4), -5], [0.2, -8.6], [0.2, -10.7]], 1.9);
    g.gassy = null;
    // za dziurą maleje w stronę zachodu słońca
    await g.tween(3.2, (k) => {
      a.shrink = 1 - k * 0.8;
      a.lift = k * 1.05;
      if (Math.random() < 0.02) sfx.tiptoe();
    });
    sfx.fart(0.5);
    world.popup('prrt', { x: 0.5, y: 1.9, z: -10.5 }, '#c5ec8a', 12);
    await g.wait(1.6);
    musicRate(1);
    return 'won';
  }
}
