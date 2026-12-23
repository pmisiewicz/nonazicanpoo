// Mały "silnik" pixel-artu: siatka kolorów + automatyczny kontur i cieniowanie.

export type Color = string;

const rgbCache = new Map<string, [number, number, number]>();
function rgb(c: Color): [number, number, number] {
  let v = rgbCache.get(c);
  if (!v) {
    const n = parseInt(c.slice(1), 16);
    v = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(c, v);
  }
  return v;
}

export const OUTLINE = '#4a2545';

export class Px {
  readonly d: (Color | null)[];
  constructor(readonly w: number, readonly h: number, fill: Color | null = null) {
    this.d = new Array(w * h).fill(fill);
  }
  get(x: number, y: number): Color | null {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x];
  }
  set(x: number, y: number, c: Color | null): void {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: Color | null): this {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  /** Elipsa; opcjonalnie przycięta do zakresu wierszy [y0, y1]. */
  ell(cx: number, cy: number, rx: number, ry: number, c: Color | null, y0 = -1e9, y1 = 1e9): this {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      if (y < y0 || y > y1) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / (rx + 0.3);
        const b = (y - cy) / (ry + 0.3);
        if (a * a + b * b <= 1) this.set(x, y, c);
      }
    }
    return this;
  }
  /** Gruby odcinek. */
  seg(x0: number, y0: number, x1: number, y1: number, r: number, c: Color): this {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) this.ell(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, r, c);
    return this;
  }
  /** Trapez: górna i dolna połówka szerokości wokół osi cx. */
  trap(cx: number, y0: number, y1: number, hw0: number, hw1: number, c: Color): this {
    for (let y = y0; y <= y1; y++) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const hw = Math.round(hw0 + (hw1 - hw0) * t);
      this.rect(cx - hw, y, hw * 2, 1, c);
    }
    return this;
  }

  toCanvas(opts: { outline?: boolean; shade?: boolean } = {}): HTMLCanvasElement {
    const { w, h } = this;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(w, h);
    const out = rgb(OUTLINE);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = this.get(x, y);
        const i = (y * w + x) * 4;
        if (c) {
          const [r, g, b] = rgb(c);
          let k = 1;
          if (opts.shade) {
            if (!this.get(x + 2, y) || !this.get(x + 1, y) || !this.get(x, y + 2)) k = 0.82;
            else if (!this.get(x - 2, y) || !this.get(x, y - 2)) k = 1.12;
          }
          img.data[i] = Math.min(255, r * k);
          img.data[i + 1] = Math.min(255, g * k);
          img.data[i + 2] = Math.min(255, b * k);
          img.data[i + 3] = 255;
        } else if (
          opts.outline &&
          (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))
        ) {
          img.data[i] = out[0];
          img.data[i + 1] = out[1];
          img.data[i + 2] = out[2];
          img.data[i + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }
}

// ---------- pikselowy tekst (font systemowy progowany do 1 bitu) ----------

export interface TextOpts {
  size?: number;
  color?: Color;
  outline?: Color | null;
  maxW?: number;
  align?: 'left' | 'center';
  bg?: Color | null;
  pad?: number;
}

const measure = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
// odstęp między literami, żeby po progowaniu się nie zlewały
measure.letterSpacing = '1px';
const fontOf = (size: number) => `bold ${size}px Tahoma, Verdana, "DejaVu Sans", sans-serif`;

export function wrapText(text: string, size: number, maxW: number): string[] {
  measure.font = fontOf(size);
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure.measureText(next).width > maxW) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

export function textCanvas(text: string, o: TextOpts = {}): HTMLCanvasElement {
  const size = o.size ?? 12;
  const color = o.color ?? '#ffffff';
  const outline = o.outline === undefined ? OUTLINE : o.outline;
  const pad = o.pad ?? 2;
  const lines = wrapText(text, size, o.maxW ?? 1e9);
  measure.font = fontOf(size);
  const lh = size + 4;
  const w = Math.max(1, Math.ceil(Math.max(...lines.map((l) => measure.measureText(l).width)))) + pad * 2;
  const h = lines.length * lh + pad * 2;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.font = fontOf(size);
  ctx.letterSpacing = '1px';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff';
  lines.forEach((l, i) => {
    const x = o.align === 'center' ? Math.round((w - measure.measureText(l).width) / 2) : pad;
    ctx.fillText(l, x, pad + i * lh + size);
  });
  const img = ctx.getImageData(0, 0, w, h);
  const on = new Uint8Array(w * h);
  for (let i = 0; i < on.length; i++) on[i] = img.data[i * 4 + 3] > 135 ? 1 : 0;
  const px = new Px(w, h, o.bg ?? null);
  if (outline)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (on[y * w + x])
          for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) px.set(x + k, y + j, outline);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on[y * w + x]) px.set(x, y, color);
  return px.toCanvas();
}

export function blit(px: Px, cv: HTMLCanvasElement, x0: number, y0: number): void {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  for (let y = 0; y < cv.height; y++)
    for (let x = 0; x < cv.width; x++) {
      const i = (y * cv.width + x) * 4;
      if (d[i + 3] > 127)
        px.set(x0 + x, y0 + y, '#' + ((1 << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).slice(1));
    }
}

export const pick = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export function shuffle<T>(a: readonly T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
