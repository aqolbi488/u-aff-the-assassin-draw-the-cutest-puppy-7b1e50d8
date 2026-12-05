// Draw the Cutest Puppy — deterministic pure-Node PNG, no dependencies.
// Renders at 2x and downsamples for soft anti-aliasing, then encodes PNG.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const W = 1024, H = 1024, SS = 2, SW = W * SS, SH = H * SS;
const buf = new Uint8ClampedArray(SW * SH * 4);

type C = [number, number, number, number];
function hex(h: string, a = 255): C {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a];
}
function blend(x: number, y: number, c: C) {
  if (x < 0 || y < 0 || x >= SW || y >= SH) return;
  const i = (y * SW + x) * 4, a = c[3] / 255;
  buf[i] = Math.round(c[0] * a + buf[i] * (1 - a));
  buf[i + 1] = Math.round(c[1] * a + buf[i + 1] * (1 - a));
  buf[i + 2] = Math.round(c[2] * a + buf[i + 2] * (1 - a));
  buf[i + 3] = 255;
}
function fillRect(x0: number, y0: number, w: number, h: number, c: C) {
  const X = Math.round(x0 * SS), Y = Math.round(y0 * SS), Wd = Math.round(w * SS), Ht = Math.round(h * SS);
  for (let y = Y; y < Y + Ht; y++) for (let x = X; x < X + Wd; x++) blend(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: C, rot = 0) {
  const X = cx * SS, Y = cy * SS, RX = rx * SS, RY = ry * SS;
  const R = Math.max(RX, RY);
  const cos = Math.cos(rot), sin = Math.sin(rot);
  for (let y = Math.floor(Y - R); y <= Y + R; y++) {
    for (let x = Math.floor(X - R); x <= X + R; x++) {
      let dx = x - X, dy = y - Y;
      if (rot !== 0) { const t = dx * cos + dy * sin; dy = -dx * sin + dy * cos; dx = t; }
      const d = (dx * dx) / (RX * RX) + (dy * dy) / (RY * RY);
      if (d <= 1) blend(x, y, c);
    }
  }
}
function circle(cx: number, cy: number, r: number, c: C) { ellipse(cx, cy, r, r, c); }
function rrect(x0: number, y0: number, w: number, h: number, r: number, c: C) {
  fillRect(x0 + r, y0, w - 2 * r, h, c);
  fillRect(x0, y0 + r, w, h - 2 * r, c);
  circle(x0 + r, y0 + r, r, c); circle(x0 + w - r, y0 + r, r, c);
  circle(x0 + r, y0 + h - r, r, c); circle(x0 + w - r, y0 + h - r, r, c);
}
function line(x1: number, y1: number, x2: number, y2: number, thick: number, c: C) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * SS * 2) + 1;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    circle(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, thick / 2, c);
  }
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, thick: number, c: C) {
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps);
    circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, thick / 2, c);
  }
}
function heart(cx: number, cy: number, s: number, c: C) {
  circle(cx - s * 0.32, cy - s * 0.18, s * 0.36, c);
  circle(cx + s * 0.32, cy - s * 0.18, s * 0.36, c);
  for (let y = 0; y < s * 0.9; y += 2) {
    const wdt = s * 0.62 * (1 - y / (s * 0.95));
    fillRect(cx - wdt, cy - s * 0.05 + y, wdt * 2, 3, c);
  }
}
function daisy(cx: number, cy: number, s: number) {
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    ellipse(cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55, s * 0.34, s * 0.18, hex("#FFFFFF"), a);
  }
  circle(cx, cy, s * 0.3, hex("#FFD166"));
  circle(cx - s * 0.08, cy - s * 0.08, s * 0.1, hex("#FFE29A"));
}

// ---- background: warm pastel sky gradient ----
for (let y = 0; y < SH; y++) {
  const t = y / SH;
  const r = Math.round(255 - t * 12), g = Math.round(247 - t * 38), b = Math.round(230 - t * 58);
  for (let x = 0; x < SW; x++) { const i = (y * SW + x) * 4; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255; }
}
// soft sun glow top-right
for (let k = 5; k >= 1; k--) circle(872, 150, 40 + k * 26, [255, 214, 130, 26]);
circle(872, 150, 62, hex("#FFD166"));
// clouds
for (const [cx, cy, s] of [[180, 150, 1], [800, 250, 0.8], [120, 300, 0.7]] as const) {
  ellipse(cx, cy, 95 * s, 34 * s, [255, 255, 255, 210]);
  ellipse(cx - 55 * s, cy + 8 * s, 60 * s, 26 * s, [255, 255, 255, 210]);
  ellipse(cx + 55 * s, cy + 8 * s, 62 * s, 27 * s, [255, 255, 255, 210]);
  circle(cx, cy - 16 * s, 38 * s, [255, 255, 255, 210]);
}
// distant soft hills
ellipse(180, 1010, 520, 210, hex("#BFE8B8"));
ellipse(860, 1020, 540, 220, hex("#A9DFA3"));

// ---- grass ground ----
fillRect(0, 872, 1024, 152, hex("#8ED081"));
ellipse(512, 872, 720, 60, hex("#8ED081"));

// ---- puppy chest (kept above the fence so nothing peeks into the grass) ----
ellipse(512, 745, 210, 118, hex("#F7D9B0"));
ellipse(512, 738, 165, 96, hex("#FFF1DC"));

// ---- floppy ears (behind head) ----
ellipse(258, 440, 105, 185, hex("#B87A4A"), 0.28);
ellipse(766, 440, 105, 185, hex("#B87A4A"), -0.28);
ellipse(272, 455, 62, 130, hex("#E8B48C"), 0.28);
ellipse(752, 455, 62, 130, hex("#E8B48C"), -0.28);
ellipse(258, 440, 105, 185, [160, 105, 62, 60], 0.28);

// ---- oversized round head ----
ellipse(512, 438, 272, 238, hex("#FDEBD0"));
ellipse(512, 428, 262, 228, hex("#FFF3E0"));
// light-brown eye patch (right side, viewer left is plain)
ellipse(628, 430, 105, 92, [240, 198, 145, 150]);
// forehead tuft
ellipse(478, 208, 42, 26, hex("#FFF3E0"), -0.4);
ellipse(520, 198, 46, 28, hex("#FFF3E0"), 0.1);
ellipse(560, 210, 40, 24, hex("#FFF3E0"), 0.45);
// cheek fluff
ellipse(272, 540, 52, 70, hex("#FFF3E0"), 0.3);
ellipse(752, 540, 52, 70, hex("#FFF3E0"), -0.3);

// ---- muzzle ----
ellipse(512, 566, 158, 100, hex("#FFFFFF"));
ellipse(512, 556, 150, 92, hex("#FFFDF8"));
// nose
ellipse(512, 528, 54, 37, hex("#4A2F28"));
ellipse(496, 518, 17, 10, [255, 255, 255, 160], -0.4);
// mouth + tiny tongue
arc(488, 566, 24, 0.15 * Math.PI, 0.95 * Math.PI, 7, hex("#8A5A44"));
arc(536, 566, 24, 0.05 * Math.PI, 0.85 * Math.PI, 7, hex("#8A5A44"));
rrect(482, 578, 60, 62, 26, hex("#FF9AA8"));
line(512, 590, 512, 628, 5, [232, 110, 128, 200]);

// ---- huge glossy eyes ----
for (const ex of [398, 626]) {
  circle(ex, 438, 56, hex("#3A2A24"));
  circle(ex, 438, 50, hex("#2B211E"));
  circle(ex, 438, 26, hex("#5C4033"));
  circle(ex, 438, 17, hex("#1E1512"));
  circle(ex - 16, 418, 15, hex("#FFFFFF"));
  circle(ex + 13, 452, 8, [255, 255, 255, 230]);
  circle(ex + 16, 420, 5, [255, 255, 255, 180]);
  // soft upper lash
  arc(ex, 434, 55, Math.PI * 1.12, Math.PI * 1.88, 9, hex("#4A3226"));
  // gentle brow
  arc(ex, 352, 62, Math.PI * 1.18, Math.PI * 1.82, 11, [184, 122, 74, 190]);
}
// blush cheeks
ellipse(336, 548, 58, 28, [255, 150, 165, 130]);
ellipse(688, 548, 58, 28, [255, 150, 165, 130]);
ellipse(336, 548, 38, 18, [255, 130, 150, 110]);
ellipse(688, 548, 38, 18, [255, 130, 150, 110]);

// ---- bandana (teal neckerchief: collar, hanging triangle, knot) ----
ellipse(512, 656, 172, 50, hex("#2AA198"));
for (let y = 0; y < 96; y += 3) {
  const wdt = 118 * (1 - y / 102);
  fillRect(512 - wdt, 652 + y, wdt * 2, 4, hex("#2AA198"));
}
for (const [dx, dy] of [[-72, 678], [-24, 692], [28, 678], [74, 690], [-48, 706], [6, 712], [54, 704]] as const)
  circle(512 + dx, dy, 8, [255, 255, 255, 220]);
circle(512, 656, 16, hex("#21867F"));
circle(512, 656, 10, hex("#FFD166"));

// ---- low wooden fence ----
fillRect(0, 716, 1024, 26, hex("#D9A066"));
fillRect(0, 742, 1024, 150, hex("#C68B59"));
for (const px of [70, 330, 590, 850]) {
  rrect(px, 700, 84, 196, 12, hex("#B87F4E"));
  fillRect(px + 8, 712, 68, 10, [255, 220, 170, 70]);
}
fillRect(0, 716, 1024, 8, [255, 230, 185, 120]);
fillRect(0, 800, 1024, 7, [120, 75, 40, 90]);
for (const [gx, gy, gw] of [[140, 770, 120], [430, 845, 150], [700, 775, 110], [250, 850, 90]] as const)
  fillRect(gx, gy, gw, 5, [140, 90, 50, 80]);
// fence nails
for (const nx of [112, 372, 632, 892]) { circle(nx, 758, 6, hex("#7A4E2D")); circle(nx, 852, 6, hex("#7A4E2D")); }

// ---- oversized paws draped over the fence ----
for (const px of [368, 656]) {
  rrect(px - 58, 668, 116, 96, 44, hex("#FFF3E0"));
  ellipse(px, 748, 58, 30, hex("#FFF3E0"));
  ellipse(px, 700, 44, 22, [255, 255, 255, 120]);
  line(px - 24, 716, px - 24, 744, 6, [200, 150, 110, 200]);
  line(px, 720, px, 750, 6, [200, 150, 110, 200]);
  line(px + 24, 716, px + 24, 744, 6, [200, 150, 110, 200]);
  ellipse(px, 762, 20, 10, [255, 160, 170, 150]);
}

// ---- foreground grass, daisies, sparkles ----
for (const [gx, gh] of [[60, 46], [150, 34], [250, 52], [760, 40], [870, 54], [960, 36], [450, 30], [580, 38]] as const) {
  line(gx, 1024, gx - 10, 1024 - gh, 7, hex("#5FA84F"));
  line(gx + 14, 1024, gx + 22, 1024 - gh * 0.8, 7, hex("#6FBE5E"));
}
daisy(128, 950, 34); daisy(888, 942, 38); daisy(796, 978, 26); daisy(218, 982, 24);
heart(150, 430, 30, [255, 140, 160, 200]);
heart(878, 470, 24, [255, 140, 160, 180]);
for (const [sx, sy] of [[210, 240], [830, 360], [300, 150]] as const) {
  line(sx - 14, sy, sx + 14, sy, 6, [255, 190, 90, 220]);
  line(sx, sy - 14, sx, sy + 14, 6, [255, 190, 90, 220]);
  circle(sx, sy, 6, hex("#FFD166"));
}

// ---- downsample 2x -> 1x ----
const out = new Uint8Array(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let r = 0, g = 0, b = 0;
  for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) {
    const i = ((y * SS + dy) * SW + (x * SS + dx)) * 4;
    r += buf[i]; g += buf[i + 1]; b += buf[i + 2];
  }
  const o = (y * W + x) * 4, n = SS * SS;
  out[o] = Math.round(r / n); out[o + 1] = Math.round(g / n); out[o + 2] = Math.round(b / n); out[o + 3] = 255;
}

// ---- minimal PNG encoder ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c; }
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, data.length);
  const t = new TextEncoder().encode(type);
  const body = new Uint8Array(t.length + data.length); body.set(t); body.set(data, t.length);
  const crc = new Uint8Array(4); new DataView(crc.buffer).setUint32(0, crc32(body));
  const all = new Uint8Array(4 + body.length + 4); all.set(len); all.set(body, 4); all.set(crc, 4 + body.length);
  return all;
}
const raw = new Uint8Array(H * (1 + W * 4));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 4)] = 0; raw.set(out.subarray(y * W * 4, (y + 1) * W * 4), y * (1 + W * 4) + 1); }
const ihdr = new Uint8Array(13);
{ const v = new DataView(ihdr.buffer); v.setUint32(0, W); v.setUint32(4, H); ihdr[8] = 8; ihdr[9] = 6; }
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  Buffer.from(chunk("IHDR", ihdr)),
  Buffer.from(chunk("IDAT", deflateSync(raw, { level: 9 }))),
  Buffer.from(chunk("IEND", new Uint8Array(0))),
]);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.png", png);
console.log(`wrote /output/entry.png ${png.length} bytes ${W}x${H}`);
