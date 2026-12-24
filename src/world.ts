import * as THREE from 'three';
import * as art from './art';
import { drawCharacter, H, W, type Look, type Pose } from './characters';
import { T } from './i18n';
import { rand, textCanvas, type Color } from './pixels';

const RENDER_H = 270;
const ROOM_W = 4.6;
const ROOM_H = 3.2;
const BACK_Z = -11;

export const SPOT = {
  spawn: [0.7, BACK_Z + 0.5],
  counter: [0, -2.75],
  wc: [ROOM_W - 0.35, -4.6],
} as const;
type Pt = readonly [number, number];

const texCache = new WeakMap<HTMLCanvasElement, THREE.CanvasTexture>();
function tex(cv: HTMLCanvasElement): THREE.CanvasTexture {
  let t = texCache.get(cv);
  if (!t) {
    t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.colorSpace = THREE.SRGBColorSpace;
    texCache.set(cv, t);
  }
  return t;
}
const fxCache = new Map<string, HTMLCanvasElement>();
const fxCanvas = (k: string) => {
  let c = fxCache.get(k);
  if (!c) fxCache.set(k, (c = art.drawFx(k)));
  return c;
};

function flat(cv: HTMLCanvasElement, tint = 0xffffff, cutout = false): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ map: tex(cv), color: tint, alphaTest: cutout ? 0.5 : 0, side: THREE.DoubleSide });
}

/** hold = ancymon wstrzymuje bąka i udaje spokojnego */
export type Mood = 'calm' | 'pee' | 'poo' | 'hold';

export class Actor {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly shadow: THREE.Mesh;
  mood: Mood = 'calm';
  talking = false;
  sad = false;
  angry = false;
  onStep?: () => void;
  private path: Pt[] = [];
  private speed = 2;
  private done?: () => void;
  private dir = { x: 0, z: 1 };
  private t = Math.random() * 10;
  private stepT = 0;
  private squirm = 0;
  private lastStep = 0;
  private hop = 0;

  constructor(private readonly world: World, readonly look: Look) {
    const h = 1.95 * look.scale;
    const geo = new THREE.PlaneGeometry((h * W) / H, h);
    geo.translate(0, h / 2, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ alphaTest: 0.5 }));
    this.mesh.position.set(SPOT.spawn[0], 0, SPOT.spawn[1]);
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9 * look.scale, 0.5 * look.scale),
      new THREE.MeshBasicMaterial({ map: tex(fxCanvas('shadow')), transparent: true, opacity: 0.28, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    world.scene.add(this.mesh, this.shadow);
    this.update(0);
  }
  get x() { return this.mesh.position.x; }
  get z() { return this.mesh.position.z; }
  get height() { return 1.95 * this.look.scale; }
  get moving() { return this.path.length > 0; }

  walk(path: Pt[], speed = 2.6): Promise<void> {
    this.path = [...path];
    this.speed = speed;
    return new Promise((r) => (this.done = r));
  }
  /** Krótki atak wiercenia się. */
  twitch(sec = 0.9): void { this.squirm = sec; }
  jump(): void { this.hop = 1; }
  /** Porzuca trasę; obietnica z walk() już się nie spełni. */
  cancel(): void {
    this.path = [];
    this.done = undefined;
  }
  /** Idzie bokiem na palcach, twarzą do kasy. */
  sneaky = false;
  /** Zakończenie: maleje i wznosi się ku horyzontowi. */
  shrink = 1;
  lift = 0;

  update(dt: number): void {
    this.t += dt;
    this.squirm = Math.max(0, this.squirm - dt);
    this.hop = Math.max(0, this.hop - dt * 2.5);
    const p = this.mesh.position;
    if (this.path.length) {
      const [tx, tz] = this.path[0];
      const dx = tx - p.x;
      const dz = tz - p.z;
      const d = Math.hypot(dx, dz);
      const s = this.speed * dt;
      if (d <= s) {
        p.x = tx;
        p.z = tz;
        this.path.shift();
        if (!this.path.length) {
          this.dir = { x: 0, z: 1 };
          this.done?.();
        }
      } else {
        this.dir = { x: dx / d, z: dz / d };
        p.x += this.dir.x * s;
        p.z += this.dir.z * s;
      }
      this.stepT += dt * this.speed * 2.4;
    }
    const walking = this.moving;
    const step = walking ? ((Math.floor(this.stepT) % 2) + 1) : 0;
    if (walking && step !== this.lastStep) this.onStep?.();
    this.lastStep = step;

    const urgent = this.mood === 'pee' || this.mood === 'poo';
    const wiggle = this.squirm > 0 ? 3 : 1;
    if (walking) p.y = Math.abs(Math.sin(this.stepT * Math.PI)) * 0.04;
    else if (this.mood === 'pee') p.y = Math.abs(Math.sin(this.t * 7)) * 0.05;
    else if (this.angry) p.y = this.t % 0.7 < 0.14 ? 0.05 : 0; // tupie nogą
    else p.y = 0;
    p.y += Math.sin(this.hop * Math.PI) * 0.2 + this.lift;

    const pose: Pose = {
      view: this.dir.z < -0.5 && !this.sneaky ? 'back' : 'front',
      angry: this.angry,
      puffed: this.mood === 'hold' && !this.talking,
      step: step as 0 | 1 | 2,
      arms: this.mood === 'poo' ? 'butt' : this.mood === 'pee' ? 'crotch' : 'idle',
      turn: this.dir.x > 0.5 ? 1 : this.dir.x < -0.5 ? -1 : 0,
      mouth: this.sad || (this.angry && !this.talking) ? 'sad' : this.squirm > 0 ? 'grit' : this.talking && Math.floor(this.t * 9) % 2 ? 'open' : urgent && Math.floor(this.t * 0.9) % 3 === 0 ? 'sad' : 'smile',
      blink: this.t % 3.1 < 0.12,
      sweat: this.mood === 'poo' || (this.mood === 'pee' && Math.floor(this.t * 0.5) % 3 === 0),
    };
    const map = tex(drawCharacter(this.look, pose));
    if (this.mesh.material.map !== map) {
      this.mesh.material.map = map;
      this.mesh.material.needsUpdate = true;
    }
    const sway = this.mood === 'poo' && !walking ? Math.sin(this.t * 9 * (wiggle > 1 ? 2.4 : 1)) * 0.022 * wiggle : 0;
    this.mesh.rotation.y = Math.atan2(this.world.camera.position.x - p.x, this.world.camera.position.z - p.z) * 0.9;
    this.mesh.rotation.z = sway;
    const breathe = 1 + Math.sin(this.t * 3) * 0.008 - (this.squirm > 0 ? 0.04 : 0);
    this.mesh.scale.set((2 - breathe) * this.shrink, breathe * this.shrink, 1);
    this.shadow.position.set(p.x, 0.012, p.z + 0.05);
    this.shadow.visible = this.mesh.visible;
  }
  remove(): void {
    this.world.scene.remove(this.mesh, this.shadow);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.world.actors.delete(this);
  }
}

interface Particle {
  m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  v: THREE.Vector3;
  g: number;
  life: number;
  max: number;
  grow: number;
  spin: number;
  owned: boolean;
}

const quad = new THREE.PlaneGeometry(1, 1);

export class World {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(65, 1, 0.05, 40);
  readonly actors = new Set<Actor>();
  private readonly renderer: THREE.WebGLRenderer;
  private parts: Particle[] = [];
  private items: THREE.Mesh[] = [];
  private props: THREE.Object3D[] = [];
  private decor: THREE.Object3D[] = [];
  private readonly gadgets = new Map<art.GadgetId, THREE.Mesh>();
  private puddles: THREE.Mesh[] = [];
  private readonly wcDoor = new THREE.Group();
  private readonly wcMesh: THREE.Mesh;
  private doorOpen = 0;
  private doorTarget = 0;
  private look = { x: 0, y: 0 };
  private yaw = 0;
  private pitch = -0.12;
  /** Punkt, na który reżyser chce skierować kamerę. */
  focus: { x: number; y: number; z: number } | null = null;
  /** Postać, za którą kamera wodzi wzrokiem. */
  follow: Actor | null = null;
  private shakeAmt = 0;
  private doorRattle = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
    this.renderer.setPixelRatio(1);
    this.scene.background = new THREE.Color('#ffd6e6');
    this.scene.fog = new THREE.Fog('#ffc9e0', 8, 22);
    this.camera.position.set(0, 1.65, 0);
    this.camera.rotation.order = 'YXZ';
    this.wcMesh = this.buildRoom();
    addEventListener('resize', () => this.resize());
    // dotyk: przeciągnięcie obraca głowę, puszczenie wraca do klienta
    let drag: { id: number; x: number; y: number } | null = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    const release = (e: PointerEvent) => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      this.look = { x: 0, y: 0 };
    };
    addEventListener('pointerup', release);
    addEventListener('pointercancel', release);
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') {
        if (drag?.id !== e.pointerId) return;
        const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
        this.look.x = clamp(((drag.x - e.clientX) / innerWidth) * 3.2, 1.7);
        this.look.y = clamp(((drag.y - e.clientY) / innerHeight) * 2, 1);
        return;
      }
      this.look.x = (e.clientX / innerWidth) * 2 - 1;
      this.look.y = (e.clientY / innerHeight) * 2 - 1;
    });
    this.resize();
  }

  resize(): void {
    const a = innerWidth / Math.max(1, innerHeight);
    const rh = a < 1 ? 420 : RENDER_H;
    this.renderer.setSize(Math.round(rh * a), rh, false);
    this.camera.aspect = a;
    // w pionie poszerzamy kąt, żeby klient się mieścił
    this.camera.fov = a < 1 ? 78 : 65;
    this.camera.updateProjectionMatrix();
  }

  /** W wąskim kadrze drzwi do WC są poza ekranem. */
  get narrow(): boolean { return this.camera.aspect < 1.2; }

  private plane(cv: HTMLCanvasElement, w: number, h: number, pos: [number, number, number], ry = 0, rx = 0, tint = 0xffffff, rep?: [number, number]): THREE.Mesh {
    const m = flat(cv, tint, true);
    m.map!.minFilter = THREE.LinearFilter; // napisy czytelne z daleka
    if (rep && m.map) {
      m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
      m.map.repeat.set(rep[0], rep[1]);
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    mesh.position.set(...pos);
    mesh.rotation.set(rx, ry, 0);
    this.scene.add(mesh);
    return mesh;
  }

  private buildRoom(): THREE.Mesh {
    const len = 13;
    const cz = BACK_Z + len / 2;
    this.plane(art.floorTex(), ROOM_W * 2, len, [0, 0, cz], 0, -Math.PI / 2, 0xffffff, [ROOM_W, len / 2]);
    this.plane(art.ceilTex(), ROOM_W * 2, len, [0, ROOM_H, cz], 0, Math.PI / 2, 0xffffff, [6, 9]);
    this.plane(art.wallTex(), ROOM_W * 2, ROOM_H, [0, ROOM_H / 2, BACK_Z], 0, 0, 0xffffff, [6, 1]);
    this.plane(art.wallTex(), len, ROOM_H, [-ROOM_W, ROOM_H / 2, cz], Math.PI / 2, 0, 0xe6dcf2, [8, 1]);
    this.plane(art.wallTex(), len, ROOM_H, [ROOM_W, ROOM_H / 2, cz], -Math.PI / 2, 0, 0xe6dcf2, [8, 1]);

    // lampy
    for (const z of [-3.5, -7, -10])
      for (const x of [-1.6, 1.6]) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.35), new THREE.MeshBasicMaterial({ color: '#fffef0' }));
        lamp.position.set(x, ROOM_H - 0.05, z);
        this.scene.add(lamp);
      }

    // wejście
    this.plane(art.doorTex('entry'), 1.15, 2.3, [0.2, 1.15, BACK_Z + 0.03]);
    this.plane(art.posterTex(T.signs.donut, '#fff6c9', '#d8487a', art.drawItem('ciastko')), 1.7, 1.6, [-2.2, 2.0, BACK_Z + 0.03]);
    this.plane(art.posterTex(T.signs.fish, '#c9f0ff', '#4a76c9', art.drawItem('ryba')), 1.6, 1.6, [2.6, 2.0, BACK_Z + 0.03]);

    // regały
    const side = art.shelfTex(220, 7);
    const side2 = art.shelfTex(220, 99);
    const mk = (x: number, label: string, a: HTMLCanvasElement) => {
      const top = new THREE.MeshBasicMaterial({ color: '#ffd6e6' });
      const s = flat(a, 0xf0e6fa);
      const e = flat(art.shelfEndTex(label));
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.75, 4.2), [s, s, top, top, e, e]);
      box.position.set(x, 0.875, -7.9);
      this.scene.add(box);
    };
    mk(-2.3, T.signs.eat, side);
    mk(2.5, T.signs.drink, side2);
    // regał przyścienny po lewej
    const wallShelf = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.85, 4.6), flat(art.shelfTex(240, 42), 0xf0e6fa));
    wallShelf.position.set(-ROOM_W + 0.2, 0.925, -3.6);
    this.scene.add(wallShelf);
    this.plane(art.posterTex(T.signs.motto, '#e6d9ff', '#7a4fc0', fxCanvas('heart')), 1.1, 1.1, [-ROOM_W + 0.03, 2.5, -3.6], Math.PI / 2);

    // toaleta
    const [, wz] = SPOT.wc;
    this.plane(art.toiletRoomTex(), 1.1, 2.2, [ROOM_W - 0.02, 1.1, wz], -Math.PI / 2);
    const frame = new THREE.MeshBasicMaterial({ color: '#fff6e6' });
    for (const [dz, y, w, h] of [[-0.6, 1.13, 0.1, 2.26], [0.6, 1.13, 0.1, 2.26], [0, 2.26, 1.3, 0.1]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, w), frame);
      b.position.set(ROOM_W - 0.04, y, wz + dz);
      this.scene.add(b);
    }
    this.wcDoor.position.set(ROOM_W - 0.06, 0, wz - 0.55);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), flat(art.doorTex('wc')));
    door.position.set(0, 1.1, 0.55);
    door.rotation.y = -Math.PI / 2;
    this.wcDoor.add(door);
    this.scene.add(this.wcDoor);
    this.plane(art.posterTex(T.signs.onlyPee, '#fff6c9', '#d8487a'), 1.25, 0.42, [ROOM_W - 0.03, 2.62, wz], -Math.PI / 2);
    this.plane(art.posterTex(T.signs.noPoo, '#ffd0d8', '#c02a4a', fxCanvas('poo')), 0.9, 1.0, [ROOM_W - 0.03, 1.7, wz + 1.35], -Math.PI / 2);

    // lada
    const pink = new THREE.MeshBasicMaterial({ color: '#ffcfde' });
    const front = flat(art.counterFrontTex());
    front.map!.wrapS = THREE.RepeatWrapping;
    front.map!.repeat.set(5, 1);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(5, 0.9, 0.95), [pink, pink, flat(art.counterTopTex()), pink, front, front]);
    counter.position.set(0, 0.45, -1.25);
    this.scene.add(counter);
    const reg = this.plane(art.registerTex(), 0.62, 0.62, [-1.3, 1.19, -1.4], 0.4);
    reg.renderOrder = 1;
    return door;
  }

  spawn(look: Look): Actor {
    const a = new Actor(this, look);
    this.actors.add(a);
    return a;
  }

  // ---------- towary na ladzie ----------
  showItems(ids: string[]): void {
    this.clearItems();
    const gap = this.camera.aspect < 1 ? 0.24 : 0.31;
    ids.forEach((id, i) => {
      const m = new THREE.Mesh(quad, flat(art.drawItem(id), 0xffffff, true));
      m.scale.setScalar(0.29);
      m.position.set((i - (ids.length - 1) / 2) * gap, 1.05, -1.5 + (i % 2) * 0.1);
      m.userData.born = i * 0.08;
      this.scene.add(m);
      this.items.push(m);
    });
  }
  /** Luźny obrazek w scenie (dorsz, czołg, spadający słoik); znika przy reset(). */
  prop(cv: HTMLCanvasElement, h: number, x: number, y: number, z: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
    const m = new THREE.Mesh(quad, flat(cv, 0xffffff, true));
    m.scale.set((h * cv.width) / cv.height, h, 1);
    m.position.set(x, y, z);
    this.scene.add(m);
    this.props.push(m);
    return m;
  }
  setPropTex(m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>, cv: HTMLCanvasElement): void {
    m.material.map = tex(cv);
    m.material.needsUpdate = true;
  }
  dropProp(m: THREE.Object3D): void {
    this.scene.remove(m);
    this.props = this.props.filter((p) => p !== m);
  }
  /** Punkt sceny w pikselach okna. */
  project(x: number, y: number, z: number): { x: number; y: number } {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  }
  /** Ile metrów w bok widać z kasy na danej głębokości. */
  halfWidth(z: number): number {
    return Math.abs(z) * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect;
  }

  /** Kupione gadżety stoją na ladzie, a sklep z czasem ładnieje. */
  dress(day: number, owned: art.GadgetId[]): void {
    for (const m of [...this.decor, ...this.gadgets.values()]) this.scene.remove(m);
    this.decor = [];
    this.gadgets.clear();
    const put = (cv: HTMLCanvasElement, h: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(quad, flat(cv, 0xffffff, true));
      m.scale.set((h * cv.width) / cv.height, h, 1);
      m.position.set(x, y, z);
      this.scene.add(m);
      return m;
    };
    const w = Math.min(1.25, this.halfWidth(-1.6) * 0.8);
    const spots: Record<art.GadgetId, [number, number, number]> = {
      gasmeter: [-w * 0.62, 1.03, -1.62], tea: [w * 0.72, 1.03, -1.55], cactus: [w * 0.98, 1.05, -1.62],
      dog: [-w * 0.28, 1.04, -1.68], mirror: [-ROOM_W + 1.1, 2.5, -6], lock: [ROOM_W - 0.25, 1.25, SPOT.wc[1] + 0.28],
    };
    for (const id of owned) {
      const [x, y, z] = spots[id];
      const m = put(art.gadgetTex(id), id === 'mirror' ? 0.9 : 0.28, x, y, z);
      if (id === 'lock') m.rotation.y = -Math.PI / 2;
      this.gadgets.set(id, m);
    }
    if (day >= 2) this.decor.push(put(art.garlandTex(), 0.75, 0, 2.85, -7.2));
    if (day >= 4) this.decor.push(put(art.garlandTex(), 0.75, 0, 2.9, -4.8));
    if (day >= 3) for (const x of [-1.5, 1.7]) this.decor.push(put(art.gadgetTex('cactus'), 0.9, x, 0.45, -10.4));
  }
  /** Jamnik drży, gdy warczy, a spokojny lekko się buja. */
  dogMood(growls: boolean, time: number): void {
    const m = this.gadgets.get('dog');
    if (!m) return;
    m.rotation.z = growls ? Math.sin(time * 55) * 0.06 : Math.sin(time * 5) * 0.025;
    m.scale.setScalar(growls ? 0.36 : 0.32);
  }
  gadgetOn(id: art.GadgetId, on: boolean): void {
    const m = this.gadgets.get(id) as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | undefined;
    if (m) this.setPropTex(m, art.gadgetTex(id, on));
  }

  clearItems(): void {
    for (const m of this.items) this.scene.remove(m);
    this.items = [];
  }
  sellItems(): void {
    for (const m of this.items) this.emit('star', m.position, 2, 0.8, 0.12);
    this.clearItems();
  }

  // ---------- cząsteczki ----------
  emit(kind: string, at: { x: number; y: number; z: number }, n: number, power = 1, size = 0.2, g = 3): void {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: tex(fxCanvas(kind)), alphaTest: 0.5 }));
      m.position.set(at.x + rand(-0.08, 0.08), at.y + rand(-0.05, 0.05), at.z + rand(-0.05, 0.05));
      m.scale.setScalar(size * rand(0.7, 1.3));
      this.scene.add(m);
      const life = rand(0.7, 1.4);
      this.parts.push({ m, v: new THREE.Vector3(rand(-1, 1), rand(0.4, 1.6), rand(-0.6, 0.8)).multiplyScalar(power), g, life, max: life, grow: 0, spin: rand(-4, 4), owned: false });
    }
  }
  /** power 3 = megabąk */
  fart(a: Actor, power = 1): void {
    const side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 6 * power; i++) {
      const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: tex(fxCanvas('puff')), transparent: true, alphaTest: 0.1 }));
      m.position.set(a.x + side * 0.3 * a.look.scale, a.height * 0.38 + rand(-0.05, 0.1), a.z - 0.05);
      m.scale.setScalar(rand(0.14, 0.24) * power);
      this.scene.add(m);
      const life = rand(0.8, 1.5);
      this.parts.push({ m, v: new THREE.Vector3((power > 1 ? (i % 2 ? 1 : -1) : side) * rand(0.3, 0.9) * power, rand(0.1, 0.6) * Math.sqrt(power), rand(-0.1, 0.2)), g: -0.2, life, max: life, grow: 0.35, spin: rand(-1, 1), owned: false });
    }
  }
  /** Napis nad postacią nie może wystawać poza kadr, także na wąskim telefonie. */
  private keepInView(m: THREE.Mesh): void {
    this.camera.updateMatrixWorld();
    const p = this.camera.worldToLocal(m.position.clone());
    if (p.z > -0.3) return;
    const hw = this.halfWidth(p.z) * 0.96;
    if (m.scale.x > hw * 2) m.scale.multiplyScalar((hw * 2) / m.scale.x);
    const room = Math.max(0, hw - m.scale.x / 2);
    p.x = Math.max(-room, Math.min(room, p.x));
    m.position.copy(this.camera.localToWorld(p));
  }
  popup(text: string, at: { x: number; y: number; z: number }, color: Color, size = 14): void {
    const cv = textCanvas(text, { size, color });
    const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: tex(cv), alphaTest: 0.5, depthTest: false }));
    m.renderOrder = 10;
    m.position.set(at.x, at.y, at.z);
    m.scale.set(cv.width * 0.0125, cv.height * 0.0125, 1);
    this.scene.add(m);
    this.keepInView(m);
    this.parts.push({ m, v: new THREE.Vector3(0, 0.45, 0), g: 0, life: 1.3, max: 1.3, grow: 0, spin: 0, owned: true });
  }
  puddle(x: number, z: number): void {
    const s = rand(0.35, 0.75);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.8), new THREE.MeshBasicMaterial({ map: tex(fxCanvas('puddle')), alphaTest: 0.5 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.008 + this.puddles.length * 0.0002, z);
    this.scene.add(m);
    this.puddles.push(m);
  }

  // ---------- drzwi i kamera ----------
  setDoor(open: boolean): void { this.doorTarget = open ? 1 : 0; }
  rattle(v: number): void { this.doorRattle = v; }
  shake(v: number): void { this.shakeAmt = Math.max(this.shakeAmt, v); }
  blowDoor(): void {
    this.wcMesh.visible = false;
    this.doorRattle = 0;
    const c = { x: ROOM_W - 0.4, y: 1.1, z: SPOT.wc[1] };
    this.emit('poo', c, 45, 3.4, 0.32, 5);
    this.emit('roll', c, 14, 3.2, 0.3, 5);
    this.emit('star', c, 16, 3.6, 0.22, 4);
    this.emit('puff', c, 26, 2, 0.6, -0.3);
    this.shake(0.3);
  }

  reset(): void {
    for (const a of [...this.actors]) a.remove();
    for (const p of this.puddles) this.scene.remove(p);
    this.puddles = [];
    for (const p of this.props) this.scene.remove(p);
    this.props = [];
    this.clearItems();
    this.focus = this.follow = null;
    this.wcMesh.visible = true;
    this.doorOpen = this.doorTarget = this.doorRattle = 0;
  }

  update(dt: number, time: number): void {
    for (const a of [...this.actors]) a.update(dt);

    for (const p of this.parts) {
      p.life -= dt;
      p.v.y -= p.g * dt;
      p.m.position.addScaledVector(p.v, dt);
      if (p.g > 0 && p.m.position.y < 0.08) {
        p.m.position.y = 0.08;
        p.v.set(p.v.x * 0.6, Math.abs(p.v.y) * 0.4, p.v.z * 0.6);
      }
      p.m.scale.addScalar(p.grow * dt);
      if (p.owned) this.keepInView(p.m);
      p.m.quaternion.copy(this.camera.quaternion);
      if (p.spin) p.m.rotateZ(p.spin * (p.max - p.life));
      if (p.m.material.transparent) p.m.material.opacity = Math.min(1, (p.life / p.max) * 1.4);
      if (p.life <= 0) {
        this.scene.remove(p.m);
        if (p.owned) p.m.material.map?.dispose();
        p.m.material.dispose();
      }
    }
    this.parts = this.parts.filter((p) => p.life > 0);

    this.items.forEach((m, i) => {
      m.userData.born -= dt;
      const t = Math.min(1, Math.max(0, m.userData.born / -0.2));
      m.scale.setScalar(0.29 * (t < 1 ? t * 1.2 : 1));
      m.position.y = 1.05 + Math.sin(time * 3 + i) * 0.008;
    });

    this.doorOpen += (this.doorTarget - this.doorOpen) * Math.min(1, dt * 9);
    this.wcDoor.rotation.y = -this.doorOpen * 1.7 + (this.doorRattle ? Math.sin(time * 60) * 0.05 * this.doorRattle : 0);

    let ty = -this.look.x * 0.55;
    let tp = -0.12 - this.look.y * 0.12;
    const target = this.follow ? { x: this.follow.x, y: 1.15, z: this.follow.z } : this.focus;
    if (target) {
      const d = new THREE.Vector3(target.x, target.y, target.z).sub(this.camera.position);
      ty = Math.atan2(-d.x, -d.z);
      tp = Math.atan2(d.y, Math.hypot(d.x, d.z));
    }
    const k = Math.min(1, dt * (this.follow ? 6 : target ? 4 : 7));
    this.yaw += (ty - this.yaw) * k;
    this.pitch += (tp - this.pitch) * k;
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 0.16);
    const s = this.shakeAmt;
    this.camera.rotation.set(this.pitch + rand(-s, s) * 0.3, this.yaw + rand(-s, s) * 0.3, rand(-s, s) * 0.2);
    this.renderer.render(this.scene, this.camera);
  }
}
