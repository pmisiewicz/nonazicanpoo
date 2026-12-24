import { T } from './i18n';
import { Px, blit, pick, textCanvas, type Color } from './pixels';

// ---------- towary (24x24) ----------

export interface Item {
  id: string;
  name: string;
  price: number;
}
const I = (id: string, name: string, price: number): Item => ({ id, name, price });

export const GROCERIES: Item[] = [
  I('mleko', 'mleko', 4), I('chleb', 'chleb', 5), I('banan', 'banany', 6), I('ser', 'ser', 9),
  I('jablko', 'jabłko', 2), I('cola', 'oranżada', 4), I('jajka', 'jajka', 11), I('ogorki', 'ogórki', 7),
  I('ciastko', 'donut', 5), I('marchew', 'marchewka', 3), I('ryba', 'rybka', 14), I('lizak', 'lizak', 2),
];
export const TOILETRIES: Item[] = [
  I('papier', 'papier toaletowy', 12), I('kostka', 'kostka do WC', 6), I('szczotka', 'szczotka do WC', 15),
  I('przepychacz', 'przepychacz', 19), I('odswiezacz', 'odświeżacz', 9),
];

export function drawItem(id: string): HTMLCanvasElement {
  const p = new Px(24, 24);
  switch (id) {
    case 'mleko':
      p.rect(6, 8, 12, 14, '#ffffff').trap(12, 3, 8, 3, 6, '#8ab6ff').rect(6, 13, 12, 5, '#8ab6ff').rect(9, 14, 6, 2, '#ffffff');
      break;
    case 'chleb':
      p.ell(12, 14, 10, 7, '#e8a35c').rect(5, 10, 2, 5, '#ffd9a0').rect(10, 8, 2, 6, '#ffd9a0').rect(15, 9, 2, 6, '#ffd9a0');
      break;
    case 'banan':
      p.seg(4, 9, 8, 17, 2.6, '#ffe14d').seg(8, 17, 19, 17, 2.8, '#ffe14d').seg(9, 8, 13, 13, 2.4, '#ffd02e').seg(13, 13, 20, 13, 2.4, '#ffd02e').rect(3, 5, 3, 3, '#8a6a3c');
      break;
    case 'ser':
      p.trap(12, 6, 20, 2, 10, '#ffd25e').ell(12, 14, 2, 2, '#e8a93c').ell(8, 18, 1.4, 1.4, '#e8a93c').ell(16, 18, 1.8, 1.4, '#e8a93c');
      break;
    case 'jablko':
      p.ell(9, 14, 6, 7, '#ff5f6d').ell(15, 14, 6, 7, '#ff5f6d').rect(12, 3, 2, 5, '#8a5a3c').ell(16, 5, 3, 1.6, '#7fd36b').rect(6, 10, 2, 3, '#ffc2c7');
      break;
    case 'cola':
      p.rect(8, 9, 9, 13, '#ff9f3c').rect(10, 3, 5, 6, '#ffbf7a').rect(10, 1, 5, 2, '#d8487a').rect(8, 12, 9, 5, '#ffffff').rect(10, 14, 5, 1, '#ff6fa5');
      break;
    case 'jajka':
      for (let i = 0; i < 3; i++) p.ell(5 + i * 7, 11, 3, 4, '#fff1dc');
      p.rect(1, 13, 22, 7, '#b99cff').rect(1, 16, 22, 1, '#9a7be0');
      break;
    case 'ogorki':
      p.rect(5, 7, 14, 15, '#c7f0c0').rect(6, 3, 12, 4, '#ff7f7f').seg(9, 11, 9, 19, 1.8, '#5fae57').seg(14, 11, 14, 19, 1.8, '#74c46a').rect(6, 8, 1, 10, '#ffffff');
      break;
    case 'ciastko':
      p.ell(12, 13, 10, 9, '#e8b06c').ell(12, 12, 9, 8, '#ff8fc0').ell(12, 12, 3, 2.6, null);
      for (const [x, y, c] of [[6, 9, '#ffe14d'], [16, 8, '#7fd6ff'], [18, 14, '#ffffff'], [7, 16, '#9be27a'], [13, 18, '#ffe14d']] as [number, number, Color][]) p.rect(x, y, 2, 1, c);
      break;
    case 'marchew':
      p.seg(9, 9, 13, 20, 2.6, '#ff9f3c').ell(9, 8, 4, 3, '#ff9f3c').seg(8, 6, 5, 1, 1, '#6cc75c').seg(9, 6, 10, 1, 1, '#6cc75c').seg(10, 6, 14, 2, 1, '#6cc75c');
      break;
    case 'ryba':
      p.ell(10, 13, 8, 5, '#7fc7ff').trap(20, 8, 18, 3, 3, '#5aa5e8').rect(5, 11, 2, 2, '#3a2440').rect(10, 10, 1, 6, '#bfe4ff').rect(13, 10, 1, 6, '#bfe4ff');
      break;
    case 'lizak':
      p.rect(11, 12, 2, 11, '#ffffff').ell(12, 8, 7, 7, '#ff6fa5').ell(12, 8, 5, 5, '#ffffff').ell(12, 8, 3, 3, '#ff6fa5').ell(12, 8, 1, 1, '#ffffff');
      break;
    case 'papier':
      p.rect(4, 7, 15, 14, '#ffffff').ell(11.5, 7, 7.4, 3.4, '#f0ecff').ell(11.5, 7, 2.6, 1.4, '#c98a55').rect(17, 9, 5, 13, '#ffffff').rect(17, 14, 5, 1, '#c9c3e6').rect(6, 14, 9, 1, '#e3def5').rect(4, 18, 11, 1, '#e3def5');
      break;
    case 'kostka':
      p.rect(4, 9, 16, 12, '#5fd6ff').rect(6, 11, 12, 8, '#c9f4ff').ell(12, 15, 3, 3, '#ff8fc0').seg(12, 9, 12, 4, 1, '#ffffff').seg(12, 3, 16, 3, 1, '#ffffff');
      break;
    case 'szczotka':
      p.rect(11, 1, 3, 13, '#ff8fb8').ell(12, 17, 5, 5, '#ffffff').rect(8, 15, 2, 1, '#c9c3e6').rect(13, 17, 3, 1, '#c9c3e6').rect(9, 19, 3, 1, '#c9c3e6');
      break;
    case 'przepychacz':
      p.rect(11, 1, 3, 14, '#e8a35c').ell(12, 19, 8, 6, '#ff5f5f', -9, 20).rect(4, 20, 17, 2, '#d84848');
      break;
    case 'paczka':
      p.rect(2, 7, 20, 15, '#d9a066').rect(2, 7, 20, 3, '#e8b98a').rect(10, 7, 4, 15, '#ff8fb8').rect(5, 13, 4, 3, '#ffffff').ell(9, 5, 3, 2, '#ff8fb8').ell(15, 5, 3, 2, '#ff8fb8').rect(16, 15, 4, 4, '#5b2d55').rect(17, 16, 1, 2, '#ff5f6d');
      break;
    case 'odswiezacz':
      p.rect(7, 8, 10, 14, '#9be27a').rect(8, 4, 8, 4, '#ffffff').rect(10, 2, 5, 2, '#b99cff').ell(12, 14, 3, 3, '#ffffff').ell(12, 14, 1.2, 1.2, '#ffd25e');
      break;
  }
  return p.toCanvas({ outline: true, shade: true });
}

// ---------- efekty ----------

export function drawFx(kind: string): HTMLCanvasElement {
  const p = new Px(16, 16);
  switch (kind) {
    case 'puff':
      p.ell(6, 9, 5, 4, '#c5ec8a').ell(10, 7, 4, 4, '#d9f7a6').ell(10, 11, 4, 3, '#b2dd74');
      return p.toCanvas({ shade: true });
    case 'poo':
      p.ell(8, 12, 6, 2.6, '#8a5a3c').ell(8, 8.5, 4.4, 2.4, '#a06a45').ell(8, 5, 2.4, 2, '#8a5a3c').rect(8, 2, 2, 2, '#a06a45');
      p.rect(5, 8, 2, 3, '#ffffff').rect(9, 8, 2, 3, '#ffffff').rect(6, 9, 1, 2, '#3a2440').rect(10, 9, 1, 2, '#3a2440').rect(6, 12, 4, 1, '#ffffff');
      return p.toCanvas({ outline: true });
    case 'roll':
      p.rect(3, 5, 9, 8, '#ffffff').ell(7.5, 5, 4.4, 2, '#e9e4ff').ell(7.5, 5, 1.4, 1, '#c98a55').rect(11, 6, 3, 8, '#ffffff');
      return p.toCanvas({ outline: true });
    case 'star':
      p.rect(7, 2, 2, 12, '#ffd25e').rect(2, 7, 12, 2, '#ffd25e').rect(5, 5, 6, 6, '#ffe99a');
      return p.toCanvas({ outline: true });
    case 'heart':
      p.ell(5, 6, 3, 3, '#ff6fa5').ell(11, 6, 3, 3, '#ff6fa5').trap(8, 7, 13, 6, 1, '#ff6fa5').rect(4, 5, 2, 1, '#ffffff');
      return p.toCanvas({ outline: true });
    case 'coin':
      p.ell(8, 8, 5, 5, '#ffd25e').ell(8, 8, 3, 3, '#ffe99a').rect(7, 6, 2, 4, '#e8a93c');
      return p.toCanvas({ outline: true });
    case 'puddle':
      p.ell(8, 8, 7, 5, '#ffe873').ell(5, 7, 2, 1, '#fffbd0');
      return p.toCanvas({ shade: true });
    case 'shadow':
      p.ell(8, 8, 7, 7, '#5b2d55');
      return p.toCanvas();
    case 'rubble':
      p.rect(3, 4, 9, 8, '#ffb9cf').rect(5, 3, 5, 10, '#ff9fbd').rect(4, 5, 3, 2, '#ffe0ee');
      return p.toCanvas({ outline: true });
    case 'smoke':
      p.ell(6, 9, 5, 4, '#b9b3c9').ell(10, 7, 4, 4, '#d7d2e2').ell(10, 11, 4, 3, '#a39cb8');
      return p.toCanvas({ shade: true });
    default:
      p.rect(5, 5, 5, 5, kind);
      return p.toCanvas();
  }
}

// ---------- tekstury sklepu ----------

export function floorTex(): HTMLCanvasElement {
  const p = new Px(64, 64);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      const a = (x + y) % 2 === 0;
      p.rect(x * 32, y * 32, 32, 32, a ? '#ffe9d6' : '#ffb9cf');
      p.rect(x * 32, y * 32, 32, 1, a ? '#fff7ec' : '#ffcfde').rect(x * 32, y * 32, 1, 32, a ? '#fff7ec' : '#ffcfde');
      p.rect(x * 32, y * 32 + 31, 32, 1, a ? '#f2cfb8' : '#ee9ab6').rect(x * 32 + 31, y * 32, 1, 32, a ? '#f2cfb8' : '#ee9ab6');
      p.rect(x * 32 + 6, y * 32 + 5, 4, 1, '#ffffff').rect(x * 32 + 5, y * 32 + 6, 1, 3, '#ffffff');
    }
  return p.toCanvas();
}

export function ceilTex(): HTMLCanvasElement {
  const p = new Px(64, 64, '#cdeffa');
  p.rect(0, 0, 64, 1, '#a6d9ea').rect(0, 0, 1, 64, '#a6d9ea');
  for (let i = 0; i < 22; i++) p.rect((i * 23) % 62, (i * 37) % 62, 2, 1, '#b7e3f1');
  return p.toCanvas();
}

/** Ściana: 64 px szerokości x 128 px wysokości na całą wysokość pokoju. */
export function wallTex(): HTMLCanvasElement {
  const p = new Px(64, 128);
  for (let x = 0; x < 64; x++) p.rect(x, 0, 1, 72, Math.floor(x / 8) % 2 ? '#ffc6dc' : '#ffd6e6');
  p.rect(0, 0, 64, 6, '#fff6e6').rect(0, 6, 64, 2, '#f0a3c0');
  for (let i = 0; i < 4; i++) p.ell(8 + i * 16, 8, 7, 5, '#fff6e6', 8);
  p.rect(0, 70, 64, 5, '#fff6e6').rect(0, 75, 64, 1, '#6fbfb3');
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) {
      const c = (x * 7 + y * 3) % 5 === 0 ? '#a7ecdf' : '#8fe0d2';
      p.rect(x * 16, 76 + y * 13, 16, 13, '#6fc7b9').rect(x * 16 + 1, 77 + y * 13, 14, 11, c).rect(x * 16 + 2, 78 + y * 13, 5, 1, '#d8fff7');
    }
  return p.toCanvas();
}

export function shelfTex(w: number, seed: number): HTMLCanvasElement {
  const p = new Px(w, 96, '#a5668b');
  const cols = ['#ff7f9f', '#ffd25e', '#7fd6c9', '#8ab6ff', '#ff9f5a', '#b99cff', '#9be27a', '#ffffff', '#ff6fa5'];
  let s = seed;
  const rnd = (n: number) => (s = (s * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let r = 0; r < 3; r++) {
    const y1 = 30 + r * 30;
    p.rect(3, y1 - 26, w - 6, 26, '#7d466f');
    let x = 5;
    while (x < w - 12) {
      const c = cols[rnd(cols.length)];
      const c2 = cols[rnd(cols.length)];
      const kind = rnd(4);
      const n = 2 + rnd(2);
      for (let i = 0; i < n && x < w - 12; i++) {
        if (kind === 0) {
          p.rect(x, y1 - 14, 8, 14, c).rect(x, y1 - 10, 8, 5, c2).rect(x, y1 - 14, 8, 1, '#ffffff').rect(x + 7, y1 - 14, 1, 14, '#5b2d55');
          x += 9;
        } else if (kind === 1) {
          p.rect(x, y1 - 20, 10, 20, c).rect(x + 2, y1 - 16, 6, 6, c2).rect(x, y1 - 20, 1, 20, '#ffffff').rect(x + 9, y1 - 20, 1, 20, '#5b2d55');
          x += 11;
        } else if (kind === 2) {
          p.rect(x + 2, y1 - 21, 3, 6, c2).rect(x, y1 - 15, 7, 15, c).rect(x, y1 - 10, 7, 4, '#ffffff').rect(x + 6, y1 - 15, 1, 15, '#5b2d55');
          x += 9;
        } else {
          p.ell(x + 4, y1 - 5, 4, 4.4, c).rect(x + 2, y1 - 8, 2, 1, '#ffffff').rect(x + 4, y1 - 12, 1, 3, '#6cc75c');
          x += 10;
        }
      }
      x += 2;
    }
    p.rect(0, y1, w, 4, '#ffe0ee').rect(0, y1 + 3, w, 1, '#d88fb0');
    for (let i = 8; i < w - 10; i += 26) p.rect(i, y1, 9, 4, '#ffd25e').rect(i + 2, y1 + 1, 5, 1, '#d8487a');
  }
  p.rect(0, 0, 3, 96, '#ffb3d1').rect(w - 3, 0, 3, 96, '#e08fb3').rect(0, 0, w, 4, '#ffe0ee');
  return p.toCanvas();
}

export function shelfEndTex(label: string): HTMLCanvasElement {
  const p = new Px(56, 96, '#ffb3d1');
  p.rect(0, 0, 56, 3, '#ffe0ee').rect(0, 0, 2, 96, '#ffd6e6').rect(54, 0, 2, 96, '#e08fb3');
  p.rect(5, 8, 46, 22, '#ffffff').rect(5, 28, 46, 2, '#e9c6d8');
  const t = textCanvas(label, { size: 14, color: '#d8487a', outline: null });
  blit(p, t, Math.round((56 - t.width) / 2), 8);
  blit(p, drawItem(pick(GROCERIES).id), 4, 38);
  blit(p, drawItem(pick(GROCERIES).id), 28, 38);
  blit(p, drawItem(pick(GROCERIES).id), 16, 64);
  return p.toCanvas();
}

export function posterTex(lines: string, bg: Color, fg: Color, icon?: HTMLCanvasElement): HTMLCanvasElement {
  const t = textCanvas(lines, { size: 13, color: fg, outline: null, align: 'center' });
  const w = Math.max(56, t.width + 10);
  const h = t.height + 10 + (icon ? 26 : 0);
  const p = new Px(w, h, '#ffffff');
  p.rect(2, 2, w - 4, h - 4, bg);
  blit(p, t, Math.round((w - t.width) / 2), 5);
  if (icon) blit(p, icon, Math.round((w - icon.width) / 2), t.height + 6);
  return p.toCanvas();
}

export function doorTex(kind: 'wc' | 'entry'): HTMLCanvasElement {
  const p = new Px(48, 96);
  if (kind === 'wc') {
    p.rect(0, 0, 48, 96, '#b98be0').rect(0, 0, 48, 2, '#d9b8f5').rect(0, 0, 2, 96, '#d9b8f5').rect(46, 0, 2, 96, '#8f62b8');
    p.rect(6, 52, 36, 36, '#a274cc').rect(8, 54, 32, 32, '#c79df0');
    p.rect(8, 8, 32, 18, '#ffffff');
    const t = textCanvas('WC', { size: 14, color: '#8f4fc0', outline: null });
    blit(p, t, Math.round((48 - t.width) / 2), 7);
    // wycięte serduszko
    p.ell(20, 35, 4, 4, '#5b2d55').ell(28, 35, 4, 4, '#5b2d55').trap(24, 36, 45, 8, 1, '#5b2d55');
    p.ell(41, 58, 2.4, 2.4, '#ffd25e');
  } else {
    p.rect(0, 0, 48, 96, '#ff8fb8').rect(4, 5, 40, 86, '#bfeaff').rect(4, 60, 40, 5, '#ff8fb8');
    p.ell(14, 18, 8, 3, '#ffffff').ell(32, 30, 9, 3, '#ffffff');
    p.rect(4, 74, 40, 17, '#9be27a').rect(38, 52, 3, 12, '#ffd25e');
    p.rect(8, 38, 32, 14, '#fff6c9');
    const t = textCanvas(T.signs.open, { size: 8, color: '#d8487a', outline: null });
    blit(p, t, Math.round((48 - t.width) / 2), 37);
  }
  return p.toCanvas();
}

export function toiletRoomTex(): HTMLCanvasElement {
  const p = new Px(48, 96, '#5fa9b8');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) p.rect(x * 12, y * 9, 11, 8, '#7cc4d1');
  p.rect(0, 72, 48, 24, '#c98fb0');
  p.rect(14, 34, 20, 18, '#ffffff').rect(14, 34, 20, 2, '#d9e6f5').rect(29, 38, 3, 2, '#ffd25e');
  p.ell(24, 60, 13, 6, '#ffffff').ell(24, 59, 9, 3.4, '#8fdcff').trap(24, 64, 82, 9, 6, '#f0f4ff');
  p.rect(38, 46, 7, 7, '#ffffff').rect(41, 53, 4, 9, '#f0ecff');
  return p.toCanvas();
}

export function counterTopTex(): HTMLCanvasElement {
  const p = new Px(192, 32, '#ffe0a8');
  p.rect(0, 0, 192, 2, '#fff3d6').rect(0, 30, 192, 2, '#e8b06c');
  p.rect(64, 3, 100, 26, '#6d5a86').rect(64, 3, 100, 1, '#8f7ab0');
  for (let i = 0; i < 10; i++) p.rect(68 + i * 10, 4, 1, 24, '#7d6a98');
  return p.toCanvas();
}

export function counterFrontTex(): HTMLCanvasElement {
  const p = new Px(64, 32);
  for (let x = 0; x < 8; x++) p.rect(x * 8, 0, 8, 32, x % 2 ? '#ff8fb8' : '#fff6e6');
  p.rect(0, 0, 64, 3, '#ffd25e');
  return p.toCanvas();
}

export function registerTex(): HTMLCanvasElement {
  const p = new Px(40, 40);
  p.rect(6, 3, 28, 13, '#6d5a86').rect(8, 5, 24, 9, '#c5f7b0');
  const t = textCanvas('0,00', { size: 8, color: '#3f7a4a', outline: null, pad: 0 });
  blit(p, t, 11, 3);
  p.trap(20, 16, 28, 13, 18, '#7fd6c9');
  for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) p.rect(8 + x * 4, 18 + y * 3, 3, 2, ['#ffffff', '#ffd25e', '#ff8fb8'][(x + y) % 3]);
  p.rect(2, 29, 36, 9, '#5fbdb0').rect(16, 32, 8, 2, '#ffd25e');
  return p.toCanvas({ outline: true, shade: true });
}

// ---------- czołg, dziura w ścianie, gadżety ----------

/** Cukierkowy Tygrys od frontu: pudełkowaty kadłub, szerokie gąsienice, wielka armata. plug = przepychacz w lufie. */
export function tankTex(plug: boolean, dead: boolean): HTMLCanvasElement {
  const p = new Px(136, 96);
  const body = dead ? '#8a8078' : '#d9bf83';
  const light = dead ? '#a0968c' : '#ecd8a4';
  const dark = dead ? '#625a58' : '#ab9058';
  const camo = dead ? '#746b66' : '#93a86c';
  const steel = '#4b4358';
  // szerokie gąsienice z klockami i błotniki
  for (const x of [2, 106]) {
    p.rect(x, 50, 28, 44, steel);
    for (let y = 53; y < 92; y += 5) p.rect(x + 1, y, 26, 2, '#7a7090').rect(x + 8, y, 2, 2, steel).rect(x + 18, y, 2, 2, steel);
    p.rect(x - 1, 46, 30, 5, dark).rect(x - 1, 46, 30, 1, light);
  }
  // kadłub: pionowa płyta czołowa, dolna płyta z zapasowymi ogniwami
  p.rect(28, 48, 80, 24, body).rect(28, 48, 80, 2, light).rect(28, 71, 80, 2, dark);
  p.trap(68, 73, 90, 39, 33, dark);
  for (let x = 36; x < 98; x += 9) p.rect(x, 76, 7, 9, steel).rect(x + 1, 78, 5, 2, '#7a7090').rect(x + 1, 82, 5, 1, '#7a7090');
  // plamy kamuflażu
  p.ell(36, 60, 6, 7, camo).ell(96, 53, 9, 3, camo).ell(58, 69, 9, 2, camo);
  // wizjer kierowcy, kulowe jarzmo km, reflektor
  p.rect(38, 53, 16, 6, dark).rect(40, 55, 12, 2, '#33222e');
  p.ell(94, 60, 5, 5, dark).ell(94, 60, 2, 2, '#33222e');
  p.ell(29, 44, 4, 4, '#ffe99a').ell(107, 44, 4, 4, '#ffe99a');
  // kupka zamiast godła
  p.ell(72, 61, 8, 8, '#fffdf2').rect(67, 64, 10, 3, '#8a5a3c').rect(69, 60, 7, 4, '#a06a45').rect(71, 56, 3, 4, '#8a5a3c').rect(69, 61, 2, 2, '#ffffff').rect(73, 61, 2, 2, '#ffffff');
  // wieża: masywny cylinder z wyrzutniami dymu i włazem dowódcy
  p.rect(36, 22, 64, 26, body).ell(68, 23, 32, 5, light).rect(36, 24, 4, 24, dark).rect(96, 24, 4, 24, dark);
  p.ell(48, 42, 7, 4, camo).ell(92, 30, 6, 5, camo);
  for (const x of [28, 101]) for (let k = 0; k < 3; k++) p.rect(x + k * 2, 24 + k * 4, 6, 3, steel);
  p.rect(50, 13, 34, 7, dark).rect(50, 13, 34, 2, light);
  for (let x = 53; x < 82; x += 6) p.rect(x, 16, 3, 2, '#33222e');
  // szerokie jarzmo i lufa 88 z hamulcem wylotowym, patrzy prosto na kasę
  p.rect(44, 29, 48, 19, dark).rect(44, 29, 48, 2, light);
  p.ell(68, 39, 13, 12, steel).ell(68, 39, 11, 10, '#7a7090').rect(54, 35, 4, 8, steel).rect(78, 35, 4, 8, steel).ell(68, 39, 7, 7, '#33222e');
  if (plug) p.ell(68, 39, 10, 8, '#ff5f5f').ell(68, 37, 7, 4, '#ff8f8f').rect(66, 15, 4, 22, '#e8a35c');
  // bielizna na antenie
  p.rect(102, 2, 1, 22, steel).rect(103, 3, 12, 4, '#ffffff').rect(103, 7, 5, 4, '#ffffff').rect(110, 7, 5, 4, '#ffffff').rect(105, 4, 2, 2, '#ff8fb8').rect(111, 4, 2, 2, '#ff8fb8');
  return p.toCanvas({ outline: true, shade: true });
}

/** Szczątki po wybuchu. */
export function wreckTex(kind: 'turret' | 'wheel' | 'toilet' | 'scorch'): HTMLCanvasElement {
  const p = new Px(kind === 'scorch' ? 96 : 48, kind === 'scorch' ? 24 : 40);
  if (kind === 'turret') p.rect(4, 12, 40, 18, '#8a8078').rect(4, 12, 40, 3, '#a0968c').rect(12, 5, 20, 7, '#625a58').rect(10, 18, 28, 12, '#625a58').ell(24, 24, 8, 8, '#4b4358').ell(24, 24, 5, 5, '#ff5f5f');
  else if (kind === 'wheel') p.ell(24, 20, 15, 15, '#4b4358').ell(24, 20, 11, 11, '#8a8078').ell(24, 20, 4, 4, '#4b4358');
  else if (kind === 'toilet') p.rect(14, 2, 20, 14, '#ffffff').rect(28, 5, 3, 2, '#ffd25e').ell(24, 21, 13, 5, '#ffffff').ell(24, 20, 9, 3, '#8fdcff').trap(24, 24, 38, 9, 6, '#f0f4ff').ell(21, 19, 3, 2, '#74c46a').ell(27, 20, 3, 2, '#5fae57');
  else p.ell(48, 12, 46, 10, '#5b4658').ell(48, 12, 32, 7, '#3f2f42').ell(30, 10, 8, 3, '#7a6278');
  return p.toCanvas({ outline: kind !== 'scorch', shade: true });
}

export function holeTex(): HTMLCanvasElement {
  const p = new Px(96, 80);
  p.ell(48, 42, 42, 36, '#8a4a72').ell(48, 43, 38, 33, '#ff9f7a');
  for (let i = 0; i < 9; i++) p.ell(48 + Math.cos(i * 0.72) * 38, 42 + Math.sin(i * 0.72) * 32, 7, 6, i % 2 ? '#8a4a72' : '#ffb9cf');
  p.ell(48, 40, 32, 26, '#ffb36b', 0, 34).ell(48, 40, 32, 26, '#ff8f8f', 35, 48).ell(48, 40, 32, 28, '#7ac06b', 49, 80);
  p.ell(48, 40, 12, 12, '#fff0a8', 0, 48).rect(45, 52, 6, 24, '#e8c48a');
  return p.toCanvas({ outline: true });
}

export type GadgetId = 'gasmeter' | 'mirror' | 'lock' | 'dog' | 'tea' | 'cactus';
export function gadgetTex(id: GadgetId, on = false): HTMLCanvasElement {
  const p = new Px(32, 32);
  switch (id) {
    case 'gasmeter':
      p.rect(6, 14, 20, 15, '#8ab6ff').rect(9, 17, 14, 6, '#ffffff').rect(on ? 19 : 11, 18, 2, 4, '#d8487a').ell(16, 8, 6, 6, on ? '#ff4f5f' : '#7fd36b').rect(13, 5, 2, 2, '#ffffff').rect(10, 25, 12, 2, '#5a84d8');
      break;
    case 'mirror':
      p.ell(16, 13, 12, 11, '#ff8fb8').ell(16, 13, 10, 9, '#c4f1ff').seg(11, 15, 17, 8, 1, '#ffffff').rect(14, 24, 4, 7, '#a0674b');
      break;
    case 'lock':
      p.seg(10, 14, 10, 8, 1.6, '#b9c3d6').seg(22, 14, 22, 8, 1.6, '#b9c3d6').seg(10, 7, 22, 7, 1.6, '#b9c3d6').rect(5, 14, 22, 15, '#ffd25e').ell(16, 20, 2.4, 2.4, '#4a2545').rect(15, 21, 3, 5, '#4a2545');
      break;
    case 'dog': {
      const fur = '#a0623c';
      p.ell(13, 21, 10, 4.4, fur).ell(20, 19, 4, 4.4, fur).seg(4, 19, 2, 13, 0.9, fur);
      for (const x of [5, 9, 17, 21]) p.rect(x, 24, 3, 5, fur).rect(x, 28, 4, 1, '#c98a55');
      p.ell(21, 13, 4.6, 4.6, fur);
      if (on) {
        // warczy: otwarty pysk, zęby, zmarszczone brwi
        p.rect(24, 11, 6, 3, '#c98a55').rect(24, 14, 5, 3, '#d8384a').rect(24, 17, 5, 2, '#c98a55');
        p.rect(25, 14, 1, 1, '#ffffff').rect(28, 14, 1, 1, '#ffffff').rect(26, 16, 1, 1, '#ffffff').rect(28, 10, 2, 2, '#33222e');
        p.rect(22, 11, 2, 2, '#33222e').rect(21, 9, 2, 1, '#33222e').rect(23, 10, 1, 1, '#33222e');
      } else p.rect(24, 13, 6, 4, '#c98a55').rect(28, 12, 2, 2, '#33222e').rect(25, 16, 4, 1, '#8a4f30').rect(22, 11, 2, 2, '#33222e');
      p.ell(18, 15, 1.8, 4.6, '#6b3f2a').rect(19, 20, 4, 2, '#ff5f6d').rect(21, 22, 1, 1, '#ffd25e');
      break;
    }
    case 'tea':
      p.rect(6, 14, 17, 13, '#ffffff').rect(8, 13, 13, 3, '#b5d86a').rect(23, 17, 4, 2, '#ffffff').rect(26, 18, 2, 5, '#ffffff').rect(23, 23, 4, 2, '#ffffff').seg(11, 9, 12, 5, 1, '#e6e1ee').seg(17, 9, 16, 4, 1, '#e6e1ee').rect(11, 19, 7, 4, '#7fd36b');
      break;
    case 'cactus':
      p.trap(16, 23, 30, 7, 5, '#e8784f').rect(11, 6, 10, 18, '#5fae57').ell(16, 7, 5, 5, '#5fae57').seg(7, 12, 7, 17, 2, '#5fae57').seg(7, 17, 11, 17, 2, '#5fae57').seg(25, 9, 25, 14, 2, '#5fae57').seg(21, 14, 25, 14, 2, '#5fae57').ell(16, 2, 2.4, 2, '#ff6fa5').rect(13, 11, 2, 2, '#33222e').rect(18, 11, 2, 2, '#33222e').rect(14, 15, 5, 1, '#33222e');
      break;
  }
  return p.toCanvas({ outline: true, shade: true });
}

export function garlandTex(): HTMLCanvasElement {
  const p = new Px(160, 24);
  const cols = ['#ff6fa5', '#ffd25e', '#7fd6c9', '#8ab6ff', '#9be27a'];
  for (let x = 0; x < 160; x++) p.rect(x, Math.round(2 + Math.sin((x / 160) * Math.PI * 4) ** 2 * 5), 1, 1, '#4a2545');
  for (let i = 0; i < 13; i++) {
    const x = 7 + i * 12;
    p.trap(x, Math.round(3 + Math.sin((x / 160) * Math.PI * 4) ** 2 * 5), Math.round(13 + Math.sin((x / 160) * Math.PI * 4) ** 2 * 5), 4, 1, cols[i % 5]);
  }
  return p.toCanvas({ outline: true });
}
