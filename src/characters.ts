import { OUTLINE, Px, pick, shuffle, type Color } from './pixels';

export type Role =
  | 'uniform'
  | 'pan'
  | 'studentka'
  | 'babcia'
  | 'hydraulik'
  | 'sanepid'
  | 'dama'
  | 'dziecko'
  | 'kierownik';

/** Wizualne wpadki ancymona. */
export type Tell = 'wasik' | 'monokl' | 'oficerki' | 'kolnierz';
export const ALL_TELLS: Tell[] = ['wasik', 'monokl', 'oficerki', 'kolnierz'];

export type Paint = 'alien' | 'robot' | 'carrot';
const PAINT: Record<Paint, Color> = { alien: '#7fcf5f', robot: '#b4bccb', carrot: '#ff9838' };

export interface Look {
  role: Role;
  skin: Color;
  hair: Color;
  hairStyle: 'short' | 'long' | 'bun' | 'bald' | 'curly' | 'comb';
  top: Color;
  topStyle: 'plain' | 'stripes' | 'uniform' | 'overall' | 'coat' | 'suit' | 'dress';
  accent: Color;
  bottom: Color;
  skirt: boolean;
  hat: 'none' | 'officer' | 'scarf' | 'plumber' | 'net' | 'lady' | 'propeller' | 'beanie' | 'bowler';
  hatColor: Color;
  prop: 'none' | 'cane' | 'wrench' | 'clipboard' | 'purse' | 'lollipop';
  beard: boolean;
  bushy: boolean;
  glasses: boolean;
  lips: boolean;
  bigNose: boolean;
  tells: Tell[];
  /** Nieudolnie pomalowana twarz (ok. 90%); dłonie i uszy zostają różowe. */
  paint: Paint | null;
  /** Jak ancymon kamufluje wąsik; przy skurczu brzucha kamuflaż na chwilę zawodzi. */
  cover: 'none' | 'hand' | 'walrus' | 'handlebar';
  scale: number;
}

export interface Pose {
  view: 'front' | 'back';
  /** 0 = stoi, 1/2 = klatki chodu */
  step: 0 | 1 | 2;
  arms: 'idle' | 'butt' | 'crotch';
  /** wstrzymuje bąka: nadęte, czerwone policzki */
  puffed?: boolean;
  /** ma dość czekania w kolejce */
  angry?: boolean;
  turn: -1 | 0 | 1;
  mouth: 'smile' | 'open' | 'grit' | 'sad';
  blink: boolean;
  sweat: boolean;
}

export const W = 64;
export const H = 96;

const UNI = '#8d9a86';
const UNI_D = '#6d7a69';
const GOLD = '#ffd25e';
const SKINS = ['#ffd9bf', '#ffcba4', '#e8a77c', '#b97750', '#8a5236'];
const HAIRS = ['#6b3f2a', '#2f2540', '#f2c14e', '#e2703a', '#a3485f', '#7a5cc9'];
const CANDY = ['#ff8fb8', '#6fd6c9', '#ffb85c', '#8ab6ff', '#b99cff', '#9be27a', '#ff7f7f'];

function base(role: Role): Look {
  const l: Look = {
    role,
    skin: pick(SKINS),
    hair: pick(HAIRS),
    hairStyle: 'short',
    top: pick(CANDY),
    topStyle: 'plain',
    accent: '#ffffff',
    bottom: pick(['#5b6fb5', '#7a5a8c', '#4f8a8b', '#a0674b']),
    skirt: false,
    hat: 'none',
    hatColor: pick(CANDY),
    prop: 'none',
    beard: false,
    bushy: false,
    glasses: false,
    lips: false,
    bigNose: false,
    tells: [],
    paint: null,
    cover: 'none',
    scale: 1,
  };
  switch (role) {
    case 'uniform':
      Object.assign(l, { top: UNI, topStyle: 'uniform', bottom: UNI_D, hat: 'officer', hatColor: UNI });
      break;
    case 'pan':
      l.topStyle = pick(['plain', 'stripes'] as const);
      l.hairStyle = pick(['short', 'bald', 'curly'] as const);
      l.hat = pick(['none', 'none', 'beanie'] as const);
      l.beard = Math.random() < 0.35;
      break;
    case 'studentka':
      l.hairStyle = pick(['long', 'bun', 'curly'] as const);
      l.topStyle = pick(['plain', 'stripes'] as const);
      l.skirt = Math.random() < 0.4;
      l.glasses = Math.random() < 0.3;
      break;
    case 'babcia':
      Object.assign(l, { hair: '#e6e1ee', hat: 'scarf', topStyle: 'dress', skirt: true, prop: 'cane', scale: 0.92 });
      l.top = pick(['#b58be0', '#7fb8e8', '#e88fae']);
      l.bottom = l.top;
      l.hatColor = pick(['#ff8fb8', '#ffb85c', '#79d3a3']);
      break;
    case 'hydraulik':
      Object.assign(l, { top: '#ff9f5a', topStyle: 'overall', accent: '#5a84d8', bottom: '#5a84d8', hat: 'plumber', hatColor: '#5a84d8', prop: 'wrench' });
      break;
    case 'sanepid':
      Object.assign(l, { top: '#f6f4ff', topStyle: 'coat', accent: '#7fd6e0', hat: 'net', hatColor: '#c9f0f2', prop: 'clipboard', glasses: true });
      break;
    case 'dama':
      Object.assign(l, { hairStyle: 'long', topStyle: 'dress', skirt: true, hat: 'lady', lips: true, prop: 'purse' });
      l.top = pick(['#ff6fa5', '#c77dff', '#ff8a6b']);
      l.bottom = l.top;
      l.hatColor = pick(['#ffd25e', '#ffb3d1', '#a7e8d8']);
      break;
    case 'dziecko':
      Object.assign(l, { topStyle: 'stripes', hat: 'propeller', hatColor: '#ff7f7f', prop: 'lollipop', scale: 0.72 });
      break;
    case 'kierownik':
      Object.assign(l, { skin: '#ffcba4', hair: '#8a5a3c', hairStyle: 'comb', top: '#6c78c9', topStyle: 'suit', accent: '#ff7f9f', bottom: '#565fa3' });
      break;
  }
  return l;
}

/** Uczciwy klient; czasem z jedną mylącą cechą. */
export function innocentLook(role: Role, decoy: boolean): Look {
  const l = base(role);
  if (decoy) {
    const kind = role === 'dziecko' ? 'nos' : pick(['wasy', 'buty', 'monokl', 'nos']);
    if (kind === 'wasy') l.bushy = true;
    else if (kind === 'buty') l.tells = ['oficerki'];
    else if (kind === 'monokl' && !l.glasses) l.tells = ['monokl'];
    else l.bigNose = true;
  }
  return l;
}

/** Ancymon w przebraniu, z którego coś zawsze wystaje. */
export function naziLook(role: Role, tells: number, paint: Paint | null = null): Look {
  const l = base(role);
  l.skin = '#ffd0b8';
  l.hair = role === 'babcia' ? '#e6e1ee' : '#6b4a35';
  l.bigNose = true;
  l.beard = false;
  if (role === 'uniform') {
    l.tells = [...ALL_TELLS];
    return l;
  }
  // przy długiej kiecce oficerki słabo widać, ale z daleka się da
  l.tells = shuffle(ALL_TELLS).slice(0, tells);
  if (Math.random() < 0.55) {
    l.cover = pick(['hand', 'hand', 'walrus', 'handlebar'] as const);
    if (!l.tells.includes('wasik')) l.tells = ['wasik', ...l.tells.slice(1)];
  }
  if (l.tells.includes('monokl')) l.glasses = false;
  if (role === 'dziecko') l.scale = 0.84;
  if (paint) {
    l.paint = paint;
    l.cover = 'none';
    l.glasses = false;
  }
  return l;
}

/** Uczciwi mają najwyżej jedną mylącą cechę, ancymon zawsze co najmniej dwie. */
export const isNazi = (l: Look): boolean => l.bigNose && l.tells.length >= 2;

const cache = new Map<string, HTMLCanvasElement>();
export function drawCharacter(l: Look, p: Pose): HTMLCanvasElement {
  const key = JSON.stringify([l, p]);
  let c = cache.get(key);
  if (!c) {
    if (cache.size > 600) cache.clear();
    c = render(l, p);
    cache.set(key, c);
  }
  return c;
}

function render(l: Look, p: Pose): HTMLCanvasElement {
  const px = new Px(W, H);
  const back = p.view === 'back';
  const has = (t: Tell) => l.tells.includes(t);
  const bob = p.step ? 1 : 0;
  const squeeze = p.arms !== 'idle';
  const by = bob + (squeeze ? 1 : 0); // przesunięcie tułowia w dół
  const boots = has('oficerki');
  const isUni = l.topStyle === 'uniform';

  // --- włosy z tyłu ---
  if (!back && l.hairStyle === 'long') px.ell(32, 32 + by, 17, 19, l.hair);

  // --- ręce za plecami rysujemy pod tułowiem ---
  const sleeve = l.topStyle === 'overall' ? l.top : l.top;
  const covering = l.cover === 'hand' && !back && p.mouth !== 'grit';
  const buttArms = (over: boolean) => {
    for (const s of covering ? [1] : [-1, 1]) {
      px.seg(32 + s * 12, 50 + by, 32 + s * 20, 60 + by, 3, sleeve);
      px.seg(32 + s * 20, 60 + by, 32 + s * (over ? 6 : 11), 70 + by, 3, sleeve);
      if (over) px.ell(32 + s * 5, 71 + by, 3, 3, l.skin);
    }
  };
  if (p.arms === 'butt' && !back) buttArms(false);

  // --- nogi ---
  for (const s of [-1, 1]) {
    const lift = (p.step === 1 && s < 0) || (p.step === 2 && s > 0) ? 4 : 0;
    const knee = squeeze ? 2 : 5;
    const foot = squeeze ? 6 : 5;
    const legC = l.skirt ? l.skin : l.bottom;
    px.seg(32 + s * 6, 70 + by, 32 + s * knee, 80 - lift, 3.4, legC);
    px.seg(32 + s * knee, 80 - lift, 32 + s * foot, 90 - lift, 3.2, boots ? '#3a3346' : legC);
    const shoe = boots ? '#3a3346' : l.skirt ? '#d8487a' : '#6b4a5e';
    if (boots) {
      px.seg(32 + s * foot, 80 - lift, 32 + s * foot, 90 - lift, 3.6, shoe);
      px.rect(32 + s * foot - 2, 82 - lift, 1, 6, '#8f86a8');
    }
    px.ell(32 + s * (foot + 1), 91 - lift, 5, 2.6, shoe);
  }

  // --- tułów ---
  const torsoBottom = l.skirt ? 82 : l.topStyle === 'coat' ? 80 : 73;
  const flare = l.skirt ? 17 : l.topStyle === 'coat' ? 14 : 12;
  px.ell(32, 51 + by, 13, 7, l.top);
  px.trap(32, 50 + by, torsoBottom + by, 13, flare, l.top);
  if (l.skirt && l.topStyle !== 'dress') px.trap(32, 68 + by, 82 + by, 12, 16, l.bottom);

  switch (l.topStyle) {
    case 'stripes':
      for (let y = 50; y < 72; y += 6) px.rect(20, y + by, 24, 3, '#ffffff');
      break;
    case 'uniform':
      px.rect(20, 66 + by, 24, 3, '#4d4152');
      px.rect(30, 66 + by, 4, 3, GOLD);
      if (!back) {
        for (let y = 50; y < 65; y += 5) px.rect(31, y + by, 2, 2, GOLD);
        px.rect(22, 54 + by, 6, 5, UNI_D).rect(36, 60 + by, 6, 4, UNI_D);
      }
      px.rect(18, 46 + by, 6, 2, GOLD).rect(40, 46 + by, 6, 2, GOLD);
      break;
    case 'overall':
      px.trap(32, 57 + by, 73 + by, 9, 12, l.accent);
      px.rect(23, 47 + by, 3, 12, l.accent).rect(38, 47 + by, 3, 12, l.accent);
      if (!back) px.rect(27, 61 + by, 10, 6, '#3f66b5').rect(23, 57 + by, 3, 3, GOLD).rect(38, 57 + by, 3, 3, GOLD);
      break;
    case 'coat':
      if (!back) {
        px.trap(32, 46 + by, 58 + by, 6, 2, l.accent);
        px.rect(32, 58 + by, 1, 23, '#c3bfd8');
        px.rect(38, 56 + by, 5, 6, '#dcd8ee').rect(39, 54 + by, 1, 5, '#ff6f91');
      }
      break;
    case 'suit':
      if (!back) {
        px.trap(32, 45 + by, 62 + by, 6, 1, '#ffffff');
        px.rect(31, 47 + by, 3, 14, l.accent);
        px.rect(37, 54 + by, 7, 4, '#fff6c9').rect(38, 55 + by, 5, 1, '#a08a4a');
      }
      break;
    case 'dress':
      for (let i = 0; i < 16; i++) px.rect(19 + ((i * 11) % 27), 54 + ((i * 7) % 27) + by, 2, 2, '#fff3d6');
      px.rect(20, 64 + by, 24, 2, '#ffffff');
      break;
  }

  // --- wystający mundur pod szyją ---
  if (has('kolnierz') || isUni) {
    px.trap(32, 43 + by, 48 + by, 9, 9, UNI_D);
    if (!back) px.rect(24, 45 + by, 5, 3, GOLD).rect(35, 45 + by, 5, 3, GOLD).rect(31, 44 + by, 2, 5, '#4d4152');
  }

  // --- ręce ---
  if (p.arms === 'butt' && back) buttArms(true);
  else if (p.arms === 'crotch') {
    for (const s of [-1, 1]) {
      px.seg(32 + s * 13, 50 + by, 32 + s * 17, 61 + by, 3, sleeve);
      if (!back) {
        px.seg(32 + s * 17, 61 + by, 32 + s * 4, 71 + by, 3, sleeve);
        px.ell(32 + s * 2, 72 + by, 3, 3, l.skin);
      }
    }
  } else if (p.arms === 'idle') {
    for (const s of [-1, 1]) {
      if (covering && s < 0) continue;
      const sw = p.step === 0 ? 0 : (p.step === 1 ? 1 : -1) * s * 3;
      px.seg(32 + s * 14, 50 + by, 32 + s * 17, 65 + by + sw, 3, sleeve);
      px.ell(32 + s * 17, 68 + by + sw, 3, 3, l.skin);
      if (s === (back ? -1 : 1)) drawProp(px, l, 32 + s * 17, 68 + by + sw);
    }
  }

  drawHead(px, l, p, back, by, has);
  // dłoń "od niechcenia" zasłania wąsik
  if (covering) {
    const hx = 31 + p.turn * 4;
    px.seg(11, 57 + by, hx - 7, 42 + by, 4, OUTLINE);
    px.seg(19, 51 + by, 11, 57 + by, 3, sleeve).seg(11, 57 + by, hx - 7, 42 + by, 3, sleeve);
    px.ell(hx, 37 + by, 7, 4.6, OUTLINE).ell(hx, 37 + by, 6, 3.6, l.skin);
    for (let i = 0; i < 2; i++) px.rect(hx, 36 + i * 2 + by, 7, 1, '#d98f7c');
  }
  return px.toCanvas({ outline: true, shade: true });
}

function drawProp(px: Px, l: Look, x: number, y: number): void {
  switch (l.prop) {
    case 'cane':
      px.rect(x, y - 2, 2, 92 - y, '#a0674b').rect(x - 4, y - 4, 6, 2, '#a0674b').rect(x - 4, y - 3, 2, 3, '#a0674b');
      break;
    case 'wrench':
      px.rect(x, y - 12, 3, 14, '#c9d3e6').ell(x + 1, y - 14, 4, 4, '#c9d3e6').rect(x, y - 19, 3, 5, null);
      break;
    case 'clipboard':
      px.rect(x - 6, y - 10, 12, 15, '#c98a55').rect(x - 5, y - 8, 10, 12, '#ffffff').rect(x - 2, y - 11, 5, 2, '#9aa3bd');
      for (let i = 0; i < 4; i++) px.rect(x - 4, y - 6 + i * 3, 7, 1, '#8ab6ff');
      break;
    case 'purse':
      px.rect(x - 5, y + 3, 11, 8, '#ffd25e').rect(x - 1, y + 5, 3, 2, '#d8487a').rect(x - 4, y - 1, 1, 4, '#d8487a').rect(x + 4, y - 1, 1, 4, '#d8487a');
      break;
    case 'lollipop':
      px.rect(x, y - 10, 2, 12, '#ffffff').ell(x + 1, y - 14, 5, 5, '#ff6fa5').ell(x + 1, y - 14, 3, 3, '#ffffff').ell(x + 1, y - 14, 1.4, 1.4, '#ff6fa5');
      break;
  }
}

function drawHead(px: Px, l: Look, p: Pose, back: boolean, by: number, has: (t: Tell) => boolean): void {
  const cy = 29 + by;
  const f = p.turn * 4;
  px.ell(18, cy + 2, 3, 4, l.skin).ell(46, cy + 2, 3, 4, l.skin);
  px.ell(32, cy, 14, 15, l.skin).ell(32, cy + 4, 14, 10, l.skin);

  // fryzura
  if (back) {
    if (l.hairStyle !== 'bald') px.ell(32, cy - 1, 15, l.hairStyle === 'long' ? 19 : 14, l.hair);
    if (l.hairStyle === 'comb') px.ell(32, cy - 8, 8, 5, l.skin);
  } else if (l.hairStyle !== 'bald') {
    if (l.hairStyle === 'comb') {
      px.ell(18, cy - 3, 3, 6, l.hair).ell(46, cy - 3, 3, 6, l.hair);
      for (let i = 0; i < 4; i++) px.rect(22 + i, cy - 15 + i * 2, 19, 1, l.hair);
    } else {
      px.ell(32, cy - 3, 15, 13, l.hair, -99, cy - 9);
      px.rect(17, cy - 9, 4, 8, l.hair).rect(43, cy - 9, 4, 8, l.hair);
      for (let i = 0; i < 4; i++) px.rect(21 + i * 6, cy - 9, 4, 2, l.hair);
    }
  }
  if (l.hairStyle === 'bun') px.ell(32, cy - 18, 6, 5, l.hair);
  if (l.hairStyle === 'curly') for (let i = 0; i < 7; i++) px.ell(18 + i * 4.7, cy - 11 - Math.sin((i / 6) * Math.PI) * 5, 4, 4, l.hair);

  // chustka idzie wokół twarzy
  if (l.hat === 'scarf') {
    px.ell(32, cy, 17, 17, l.hatColor);
    if (!back) {
      px.ell(32, cy + 2, 12, 12, l.skin);
      px.ell(32, cy - 7, 10, 4, l.hair, -99, cy - 6);
      px.trap(32, cy + 14, cy + 20, 3, 6, l.hatColor);
    }
    for (const [x, y] of [[20, -8], [28, -14], [38, -13], [45, -6], [17, 3], [46, 5]]) px.rect(x, cy + y, 2, 2, '#ffffff');
  }

  if (!back) drawFace(px, l, p, cy, f, has);
  drawHat(px, l, cy, back);
}

function drawFace(px: Px, l: Look, p: Pose, cy: number, f: number, has: (t: Tell) => boolean): void {
  const ink = '#3a2440';
  const nazi = l.bigNose && l.tells.length >= 2;
  if (l.paint) {
    const c = PAINT[l.paint];
    px.ell(32, cy + 2, 12.6, 12, c);
    // niedoróbki: łaty gołej skóry, zacieki na szyi
    px.ell(22, cy + 9, 2.4, 1.6, l.skin).rect(41, cy - 4, 3, 3, l.skin).rect(27, cy - 6, 4, 1, l.skin).rect(38, cy + 11, 3, 2, l.skin);
    px.rect(24, cy + 14, 2, 4, c).rect(35, cy + 14, 2, 6, c).rect(40, cy + 13, 1, 3, c);
    if (l.paint === 'robot') for (const [x, y] of [[22, -1], [42, 7], [23, 5]]) px.rect(x, cy + y, 2, 2, '#6d7688');
    if (l.paint === 'alien') px.rect(26, cy + 6, 2, 1, '#4f9a3a').rect(37, cy + 5, 3, 1, '#4f9a3a');
  }
  if (p.puffed) px.ell(19, cy + 6, 5, 4.4, '#ff6f7d').ell(45, cy + 6, 5, 4.4, '#ff6f7d');
  if (p.angry) px.ell(22 + f, cy + 5, 4, 3, '#ff5f6d').ell(42 + f, cy + 5, 4, 3, '#ff5f6d');
  // rumieńce
  px.ell(22 + f, cy + 5, 2.6, 1.6, p.sweat ? '#ff7f8f' : '#ff9fa8').ell(42 + f, cy + 5, 2.6, 1.6, p.sweat ? '#ff7f8f' : '#ff9fa8');
  // oczy
  for (const s of [-1, 1]) {
    const x = 32 + s * 6 + f;
    if (p.blink || p.mouth === 'grit') {
      px.rect(x - 2, cy, 4, 1, ink);
      if (p.mouth === 'grit') px.set(x - s * 2 - (s > 0 ? 0 : 1), cy - 1, ink);
    } else {
      px.rect(x - 2, cy - 3, 4, 6, ink).rect(x - 1, cy - 2, 2, 2, '#ffffff');
    }
    if (l.lips) px.rect(x - 3, cy - 4, 6, 1, ink).set(x + s * 3, cy - 5, ink);
    // brwi
    const tilt = nazi || p.sweat || p.angry ? 1 : 0;
    px.rect(x - 2, cy - 6, 4, 1, l.hair);
    if (tilt) px.rect(x - 2 + (s < 0 ? -1 : 3), cy - 5, 2, 1, l.hair);
  }
  // nos
  if (l.bigNose) px.ell(32 + f * 1.3, cy + 4, 3, 2.6, '#f79a8f').set(31 + f, cy + 3, '#ffd9d0');
  else px.rect(31 + f, cy + 3, 2, 2, '#e58f7c');

  if (l.beard) {
    px.ell(32 + f * 0.5, cy + 10, 11, 6, l.hair, cy + 7);
  }
  // usta
  const mx = 32 + f;
  const lip = l.lips ? '#e0245e' : '#a03a52';
  if (p.mouth === 'open') px.ell(mx, cy + 10, 3, 2.4, '#7a2340').rect(mx - 1, cy + 11, 3, 1, '#ff8f9f');
  else if (p.mouth === 'grit') px.rect(mx - 4, cy + 9, 8, 3, '#ffffff').rect(mx - 4, cy + 10, 8, 1, ink).rect(mx - 1, cy + 9, 1, 3, ink);
  else if (p.mouth === 'sad') px.rect(mx - 2, cy + 9, 4, 1, lip).rect(mx - 3, cy + 10, 1, 1, lip).rect(mx + 2, cy + 10, 1, 1, lip);
  else px.rect(mx - 2, cy + 10, 4, l.lips ? 2 : 1, lip).rect(mx - 3, cy + 9, 1, 1, lip).rect(mx + 2, cy + 9, 1, 1, lip);

  if (has('wasik')) px.rect(mx - 2, cy + 6, 5, 3, '#33222e');
  if (l.cover === 'walrus' || l.cover === 'handlebar') {
    // doklejony wąs: krzywy, w złym kolorze, przy skurczu się odkleja
    const y = cy + (p.mouth === 'grit' ? 12 : 7);
    const c = l.cover === 'walrus' ? '#e2703a' : '#f2c14e';
    if (l.cover === 'walrus') px.ell(mx - 4, y + 1, 5, 2.4, c).ell(mx + 4, y, 5, 2.4, c);
    else {
      px.seg(mx - 6, y + 1, mx + 6, y, 1.4, c);
      px.rect(mx - 10, y - 2, 2, 3, c).rect(mx + 9, y - 3, 2, 3, c);
    }
  }
  if (l.bushy) px.ell(mx - 4, cy + 8, 4, 1.8, l.hair).ell(mx + 4, cy + 8, 4, 1.8, l.hair);

  if (l.glasses)
    for (const s of [-1, 1]) {
      const x = 32 + s * 6 + f;
      px.rect(x - 4, cy - 4, 8, 1, '#ff7f5a').rect(x - 4, cy + 3, 8, 1, '#ff7f5a').rect(x - 4, cy - 4, 1, 8, '#ff7f5a').rect(x + 3, cy - 4, 1, 8, '#ff7f5a');
      px.rect(31 + f, cy - 1, 2, 1, '#ff7f5a');
    }
  if (has('monokl')) {
    // gruba oprawka z ciemnym konturem, inaczej ginie na jasnej skórze
    const x = 39 + f;
    const y = cy - 1;
    for (let i = 0; i < 12; i++) px.rect(x + 5 + (i % 4 < 2 ? 0 : 1), y + 4 + i, 2, 1, i % 2 ? OUTLINE : GOLD);
    px.ell(x, y, 6.6, 6.6, OUTLINE).ell(x, y, 5.6, 5.6, '#ffb91f').ell(x, y, 3.8, 3.8, '#c4f1ff');
    if (p.blink || p.mouth === 'grit') px.rect(x - 2, y + 1, 5, 1, ink);
    else px.rect(x - 2, y - 2, 4, 5, ink).rect(x - 1, y - 1, 2, 2, '#ffffff');
    px.rect(x + 2, y - 3, 1, 2, '#ffffff').rect(x - 4, y - 4, 2, 1, '#fff3b8');
  }
  if (p.sweat) {
    for (const [x, y] of [[20, -4], [44, -2], [23, 9], [42, 11]]) px.rect(x, cy + y, 2, 3, '#7fd8ff').set(x, cy + y, '#ffffff');
  }
}

function drawHat(px: Px, l: Look, cy: number, back: boolean): void {
  const c = l.hatColor;
  const top = cy - 15;
  switch (l.hat) {
    case 'officer':
      px.ell(32, top - 1, 20, 7, c);
      px.rect(18, top + 3, 28, 5, UNI_D);
      if (!back) {
        px.ell(32, top + 9, 14, 2.6, '#3a3346');
        px.rect(20, top + 6, 24, 1, GOLD);
        // kupka z koroną zamiast orła
        px.rect(28, top + 2, 9, 2, '#8a5a3c').rect(29, top, 7, 2, '#a06a45').rect(31, top - 3, 3, 3, '#8a5a3c');
        px.set(30, top + 1, '#ffffff');
        px.set(34, top + 1, '#ffffff');
      }
      break;
    case 'plumber':
      px.ell(32, cy - 7, 16, 12, c, -99, cy - 8);
      if (!back) px.ell(32, cy - 8, 17, 2.4, '#3f66b5').ell(32, cy - 14, 4, 4, '#ffffff').rect(31, cy - 16, 3, 4, '#5a84d8');
      break;
    case 'net':
      px.ell(32, cy - 5, 17, 13, c, -99, cy - 7);
      for (let i = 0; i < 6; i++) px.rect(19 + i * 5, cy - 9 - (i % 2) * 3, 2, 2, '#ffffff');
      px.rect(16, cy - 8, 32, 2, '#8fd8dc');
      break;
    case 'lady':
      px.ell(32, cy - 9, 25, 4, c);
      px.ell(32, cy - 13, 13, 9, c, -99, cy - 9);
      px.rect(19, cy - 12, 26, 3, '#d8487a');
      if (!back) {
        for (const [x, y] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) px.ell(42 + x, cy - 13 + y, 2.2, 2.2, '#ffffff');
        px.ell(42, cy - 13, 1.6, 1.6, GOLD);
      }
      break;
    case 'propeller':
      for (let i = 0; i < 5; i++) {
        const col = ['#ff7f7f', '#ffd25e', '#7fd6c9', '#8ab6ff', '#ff8fb8'][i];
        for (let y = cy - 20; y <= cy - 8; y++)
          for (let x = 17 + i * 6; x < 23 + i * 6; x++) {
            const a = (x - 32) / 15.5;
            const b = (y - cy + 8) / 12.5;
            if (a * a + b * b <= 1) px.set(x, y, col);
          }
      }
      px.rect(31, cy - 24, 2, 4, '#ffffff').ell(26, cy - 25, 5, 1.6, '#ffd25e').ell(38, cy - 25, 5, 1.6, '#ff7f7f');
      break;
    case 'bowler':
      px.ell(32, cy - 10, 19, 3, c).ell(32, cy - 14, 12, 9, c, -99, cy - 10).rect(20, cy - 13, 24, 2, '#8a8298');
      break;
    case 'beanie':
      px.ell(32, cy - 7, 16, 13, c, -99, cy - 8);
      px.rect(16, cy - 10, 32, 4, '#ffffff').ell(32, cy - 21, 4, 3.4, '#ffffff');
      break;
  }
}
