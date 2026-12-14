// Procedural textures drawn on <canvas>: floor, walls, labels, signs and
// "coming soon" placeholders. No external image files are needed for these.
import * as THREE from '../vendor/three/three.module.min.js';

export const SERIF = '"EB Garamond", Garamond, Georgia, "Times New Roman", serif';
export const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

let maxAniso = 4;
export function setMaxAnisotropy(n) { maxAniso = Math.max(1, Math.min(8, n || 1)); }

export async function fontsReady(timeoutMs = 3000) {
  if (!document.fonts || !document.fonts.load) return;
  const loads = Promise.all([
    document.fonts.load(`600 64px "EB Garamond"`),
    document.fonts.load(`400 64px "EB Garamond"`),
    document.fonts.load(`italic 400 64px "EB Garamond"`),
    document.fonts.load(`400 32px Inter`),
    document.fonts.load(`500 32px Inter`),
    document.fonts.load(`600 32px Inter`),
    document.fonts.load(`400 64px "Sedgwick Ave Display"`),
    document.fonts.load(`400 64px Bungee`),
  ]).catch(() => {});
  await Promise.race([loads, new Promise((r) => setTimeout(r, timeoutMs))]);
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export function canvasTexture(canvas, { repeat = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

function rand(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/* ---------- text layout ---------- */

function wrap(ctx, text, maxWidth) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (!line || ctx.measureText(test).width <= maxWidth) line = test;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}

function ellipsize(ctx, line, maxWidth) {
  let s = line;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

export function fitText(ctx, text, { font, maxWidth, maxLines = 1, size, minSize }) {
  for (let s = size; s >= minSize; s -= 2) {
    ctx.font = font(s);
    const lines = wrap(ctx, text, maxWidth);
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) return { size: s, lines };
  }
  ctx.font = font(minSize);
  let lines = wrap(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1], maxWidth);
  }
  lines = lines.map((l) => (ctx.measureText(l).width > maxWidth ? ellipsize(ctx, l, maxWidth) : l));
  return { size: minSize, lines };
}

function spaced(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

/* ---------- surfaces ---------- */

export function woodFloorTexture() {
  // 1024 px = 2 m of floor; 11 rows of oak planks about 18 cm wide
  const W = 1024, Hh = 1024, rows = 11, ph = Hh / rows;
  const c = makeCanvas(W, Hh);
  const g = c.getContext('2d');
  const r = rand(7);
  const tones = ['#8a6a4e', '#80624a', '#927154', '#7b5d46', '#87674c', '#957457', '#7f6048', '#8d6c50'];
  const plank = (x0, x1, y0, y1, tone, seed) => {
    for (const shift of [0, -W, W]) {
      const a = x0 + shift, b = x1 + shift;
      if (b < 0 || a > W) continue;
      g.fillStyle = tone;
      g.fillRect(a, y0, b - a, y1 - y0);
      g.save();
      g.beginPath(); g.rect(a, y0, b - a, y1 - y0); g.clip();
      // long grain lines
      for (let k = 0; k < 14; k++) {
        const yy = y0 + 3 + ((k * 7.3 + seed * 13) % (y1 - y0 - 6));
        g.globalAlpha = 0.05 + ((k * 37 + seed) % 5) * 0.018;
        g.strokeStyle = k % 3 ? '#3b2616' : '#f2dcc0';
        g.lineWidth = k % 4 ? 1 : 1.8;
        g.beginPath();
        g.moveTo(a, yy);
        for (let xx = a; xx <= b; xx += 18) g.lineTo(xx, yy + Math.sin((xx + seed * 41) * 0.011 + k) * 1.6);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.restore();
      g.fillStyle = 'rgba(40,24,12,0.45)';
      g.fillRect(a, y0, 1.5, y1 - y0);
    }
  };
  for (let row = 0; row < rows; row++) {
    const y0 = Math.round(row * ph), y1 = Math.round((row + 1) * ph);
    let x = r() * W;
    const end = x + W;
    let n = 0;
    while (x < end - 1) {
      const len = Math.min(end - x, W * (0.42 + r() * 0.4));
      plank(x, x + len, y0, y1, tones[Math.floor(r() * tones.length)], row * 7 + n++);
      x += len;
    }
    g.fillStyle = 'rgba(36,22,11,0.5)';
    g.fillRect(0, y0, W, 1.5);
  }
  return canvasTexture(c, { repeat: true });
}

export function laylightTexture() {
  const S = 512;
  const c = makeCanvas(S, S);
  const g = c.getContext('2d');
  g.fillStyle = '#fffbf3';
  g.fillRect(0, 0, S, S);
  g.strokeStyle = '#ddd2bf';
  g.lineWidth = 6;
  for (let i = 0; i <= 4; i++) {
    const p = (i / 4) * S;
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, S); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(S, p); g.stroke();
  }
  return canvasTexture(c);
}

/* ---------- museum labels & signs ---------- */

// Small wall label next to an exhibit.
export function labelCanvas({ eyebrow = '', title = '', contributor = '', body = '', bodyMuted = false, badges = [] }) {
  const W = 1024, Hh = 600, P = 58;
  const c = makeCanvas(W, Hh);
  const g = c.getContext('2d');
  g.fillStyle = '#f6f1e7';
  g.fillRect(0, 0, W, Hh);
  g.strokeStyle = '#d9cfbd'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, Hh - 4);
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  let y = P + 22;
  if (eyebrow) {
    g.fillStyle = '#8b6a33';
    g.font = `600 25px ${SANS}`;
    spaced(g, 3);
    const eb = fitText(g, eyebrow.toUpperCase(), { font: (s) => `600 ${s}px ${SANS}`, maxWidth: W - 2 * P, size: 25, minSize: 18 });
    g.fillText(eb.lines[0] || '', P, y);
    spaced(g, 0);
    y += 26;
  }
  const t = fitText(g, title, { font: (s) => `600 ${s}px ${SERIF}`, maxWidth: W - 2 * P, maxLines: 2, size: 66, minSize: 40 });
  g.fillStyle = '#1f1b16';
  for (const line of t.lines) { y += t.size * 1.02; g.fillText(line, P, y); }
  if (contributor) {
    y += 46;
    g.fillStyle = '#3b342c';
    const cfit = fitText(g, contributor, { font: (s) => `600 ${s}px ${SANS}`, maxWidth: W - 2 * P, size: 32, minSize: 24 });
    g.fillText(cfit.lines[0] || '', P, y);
  }
  if (body) {
    y += 18;
    const room = Hh - P - (badges.length ? 54 : 0) - y;
    const lh = 1.36;
    let size = 27;
    const lines = Math.max(1, Math.floor(room / (size * lh)));
    const b = fitText(g, body, { font: (s) => `${bodyMuted ? 'italic 400' : '400'} ${s}px ${bodyMuted ? SERIF : SANS}`, maxWidth: W - 2 * P, maxLines: lines, size, minSize: 23 });
    size = b.size;
    g.fillStyle = bodyMuted ? '#8a7f70' : '#4a433a';
    for (const line of b.lines) { y += size * lh; g.fillText(line, P, y); }
  }
  if (badges.length) {
    let x = P;
    const by = Hh - P + 6;
    g.font = `600 22px ${SANS}`;
    for (const badge of badges) {
      const w = g.measureText(badge).width + 30;
      g.fillStyle = '#1f3a2c';
      roundRect(g, x, by - 30, w, 40, 20); g.fill();
      g.fillStyle = '#f3ecdd';
      g.fillText(badge, x + 15, by - 3);
      x += w + 12;
    }
  }
  return c;
}

// Large lettering painted on the wall (transparent background).
export function signCanvas({ eyebrow = '', title = '', subtitle = '', width = 2048, height = 640, align = 'center' }) {
  const c = makeCanvas(width, height);
  const g = c.getContext('2d');
  const P = 40;
  const x = align === 'center' ? width / 2 : P;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  let y = 0;
  const ebSize = Math.round(height * 0.115);
  const titleMax = Math.round(height * (subtitle ? 0.3 : 0.4));
  if (eyebrow) {
    g.font = `600 ${ebSize}px ${SANS}`;
    spaced(g, Math.round(ebSize * 0.28));
    g.fillStyle = '#d8b874';
    y = P + ebSize;
    g.fillText(eyebrow.toUpperCase(), x, y);
    spaced(g, 0);
  }
  const t = fitText(g, title, { font: (s) => `600 ${s}px ${SERIF}`, maxWidth: width - 2 * P, maxLines: 1, size: titleMax, minSize: Math.round(titleMax * 0.45) });
  g.fillStyle = '#2e2a25';
  y += t.size * 1.05 + (eyebrow ? ebSize * 0.35 : P * 0.5);
  g.fillText(t.lines[0] || '', x, y);
  if (subtitle) {
    const remaining = height - y - P;
    const s = fitText(g, subtitle, { font: (sz) => `400 ${sz}px ${SANS}`, maxWidth: width - 2 * P - 120, maxLines: 2, size: Math.round(height * 0.068), minSize: Math.round(height * 0.05) });
    g.fillStyle = '#4a443c';
    for (const line of s.lines) { y += s.size * 1.38; if (y <= height - P * 0.5) g.fillText(line, x, y); }
    void remaining;
  }
  return c;
}

/* ---------- loading exhibit photos ---------- */

// Loads an image and downsizes it on a canvas so very large phone photos
// don't exhaust GPU memory. Resolves with { texture, width, height }.
export function loadImageTexture(url, maxSize = 1400) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) { reject(new Error(`Empty image: ${url}`)); return; }
      let src = img, sw = w, sh = h;
      const target = Math.min(1, maxSize / Math.max(w, h));
      const tw = Math.max(1, Math.round(w * target)), th = Math.max(1, Math.round(h * target));
      // step down in halves for smoother results
      while (sw / 2 > tw && sh / 2 > th) {
        const step = makeCanvas(Math.round(sw / 2), Math.round(sh / 2));
        step.getContext('2d').drawImage(src, 0, 0, step.width, step.height);
        src = step; sw = step.width; sh = step.height;
      }
      const c = makeCanvas(tw, th);
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(src, 0, 0, tw, th);
      resolve({ texture: canvasTexture(c), width: w, height: h });
    };
    img.onerror = () => reject(new Error(`Missing image: ${url}`));
    img.src = url;
  });
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/* ---------- "Inspired by CSER" graffiti mural (lobby) ---------- */
export function graffitiCanvas() {
  const W = 2048, H = 1400;
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const r = rand(21);
  const INK = '#24143f';

  // soft overspray clouds behind the lettering
  const blob = (x, y, rad, color, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(${color},${a})`);
    gr.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  };
  blob(620, 900, 620, '40,190,175', 0.30);
  blob(1450, 820, 640, '255,95,162', 0.26);
  blob(1050, 420, 520, '255,210,63', 0.22);
  // spray speckle
  for (let i = 0; i < 2600; i++) {
    const x = 120 + r() * (W - 240), y = 180 + r() * (H - 320);
    const col = ['40,190,175', '255,95,162', '108,75,255', '255,210,63'][Math.floor(r() * 4)];
    g.fillStyle = `rgba(${col},${0.12 + r() * 0.35})`;
    g.beginPath(); g.arc(x, y, 0.8 + r() * 2.6, 0, Math.PI * 2); g.fill();
  }

  // big "CSER" — block letters with a 3D drop, thick outline, and a bright gradient
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  const word = 'CSER';
  let size = 600;
  g.font = `400 ${size}px Bungee, Impact, "Arial Black", sans-serif`;
  while (g.measureText(word).width > W - 300 && size > 200) { size -= 10; g.font = `400 ${size}px Bungee, Impact, "Arial Black", sans-serif`; }
  const cx = W / 2 + 40, base = 1120;
  for (let i = 30; i > 0; i -= 2) { g.fillStyle = INK; g.fillText(word, cx + i, base + i); }   // 3D block
  g.strokeStyle = INK; g.lineWidth = 44; g.strokeText(word, cx, base);
  const grad = g.createLinearGradient(0, base - size * 0.78, 0, base);
  grad.addColorStop(0, '#ffe066');
  grad.addColorStop(0.45, '#ff5fa2');
  grad.addColorStop(1, '#6c4bff');
  g.fillStyle = grad; g.fillText(word, cx, base);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 7; g.strokeText(word, cx - 5, base - 6);
  g.fillStyle = grad; g.fillText(word, cx, base);

  // paint drips under the letters
  const tw = g.measureText(word).width, left = cx - tw / 2;
  for (let i = 0; i < 9; i++) {
    const x = left + 60 + r() * (tw - 120), len = 50 + r() * 140, wdt = 12 + r() * 10;
    g.fillStyle = '#6c4bff'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(x - wdt / 2, base - 8); g.lineTo(x - wdt / 2, base + len); g.arc(x, base + len, wdt / 2, Math.PI, 0, true); g.lineTo(x + wdt / 2, base - 8); g.closePath();
    g.stroke(); g.fill();
  }

  // shine marks
  g.strokeStyle = '#ffffff'; g.lineCap = 'round';
  [[0.08, 0.22], [0.33, 0.2], [0.57, 0.24], [0.8, 0.2]].forEach(([fx, fy]) => {
    const x = left + tw * fx, y = base - size * (0.78 - fy);
    g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y - 34); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.arc(x + 58, y - 54, 4, 0, Math.PI * 2); g.stroke();
  });

  // "Inspired by" tag, tilted, above the block letters
  g.save();
  g.translate(600, 455);
  g.rotate(-0.12);
  g.textAlign = 'center';
  g.font = `400 230px "Sedgwick Ave Display", "Permanent Marker", cursive`;
  g.fillStyle = INK; g.fillText('Inspired by', 10, 12);
  g.strokeStyle = INK; g.lineWidth = 26; g.strokeText('Inspired by', 0, 0);
  g.fillStyle = '#ffffff'; g.fillText('Inspired by', 0, 0);
  g.restore();

  // crown + sparkles
  const star = (x, y, s, fill) => {
    g.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? s * 0.32 : s;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  };
  const crownX = left + tw * 0.13, crownY = base - size * 0.86;
  g.beginPath();
  g.moveTo(crownX - 95, crownY + 40); g.lineTo(crownX - 110, crownY - 70); g.lineTo(crownX - 45, crownY - 15);
  g.lineTo(crownX, crownY - 95); g.lineTo(crownX + 45, crownY - 15); g.lineTo(crownX + 110, crownY - 70); g.lineTo(crownX + 95, crownY + 40);
  g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke();
  star(1640, 330, 70, '#ffffff'); star(1780, 520, 42, '#2ec4b6'); star(250, 1180, 52, '#ffd23f'); star(1860, 1160, 60, '#ff5fa2');

  // swoosh underline
  g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 34;
  g.beginPath(); g.moveTo(360, 1290); g.quadraticCurveTo(1050, 1220, 1720, 1300); g.stroke();
  g.strokeStyle = '#2ec4b6'; g.lineWidth = 18;
  g.beginPath(); g.moveTo(360, 1290); g.quadraticCurveTo(1050, 1220, 1720, 1300); g.stroke();
  return c;
}
