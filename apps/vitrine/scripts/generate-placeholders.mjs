/**
 * Gera PNGs originais de placeholder (formas geométricas).
 * Não usa foto, marca ou catálogo de terceiros.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function hex(value) {
  const n = parseInt(value.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function png(width, height, paint) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x / width, y / height);
      const i = row + 1 + x * 3;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function inRect(nx, ny, x0, y0, x1, y1) {
  return nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1;
}

function inCircle(nx, ny, cx, cy, r) {
  const dx = nx - cx;
  const dy = ny - cy;
  return dx * dx + dy * dy <= r * r;
}

const paper = hex('#F4F0E6');
const ink = hex('#1C1C1C');
const sand = hex('#E4CBA8');
const olive = hex('#6E7A4F');
const sky = hex('#C5D5E4');
const clay = hex('#C47A5A');
const moss = hex('#3E5C4A');
const coal = hex('#4A4A4A');
const blush = hex('#E7C1B8');
const ivory = hex('#F7F4EE');
const night = hex('#2C3140');
const linen = hex('#D8CBB8');

function shirt(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.28, 0.2, 0.72, 0.86)) color = cloth;
    if (inRect(nx, ny, 0.1, 0.22, 0.9, 0.4)) color = cloth;
    if (inCircle(nx, ny, 0.5, 0.2, 0.08)) color = bg;
    return color;
  };
}

function pants(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.3, 0.16, 0.7, 0.34)) color = cloth;
    if (inRect(nx, ny, 0.3, 0.32, 0.48, 0.9)) color = cloth;
    if (inRect(nx, ny, 0.52, 0.32, 0.7, 0.9)) color = cloth;
    return color;
  };
}

function dress(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.38, 0.14, 0.62, 0.32)) color = cloth;
    const flare = 0.16 + (ny - 0.3) * 0.55;
    if (ny > 0.3 && ny < 0.9 && Math.abs(nx - 0.5) < flare) color = cloth;
    return color;
  };
}

function coat(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.26, 0.16, 0.74, 0.88)) color = cloth;
    if (inRect(nx, ny, 0.12, 0.2, 0.3, 0.62)) color = cloth;
    if (inRect(nx, ny, 0.7, 0.2, 0.88, 0.62)) color = cloth;
    if (inRect(nx, ny, 0.48, 0.2, 0.52, 0.88)) color = bg;
    return color;
  };
}

function stripeShirt(bg, cloth, line) {
  return (nx, ny) => {
    const base = shirt(bg, cloth)(nx, ny);
    if (base === cloth && Math.floor(nx * 18) % 2 === 0 && ny > 0.34) return line;
    return base;
  };
}

function skirt(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.34, 0.18, 0.66, 0.32)) color = cloth;
    const flare = 0.14 + (ny - 0.3) * 0.4;
    if (ny > 0.3 && ny < 0.78 && Math.abs(nx - 0.5) < flare) color = cloth;
    if (ny > 0.4 && ny < 0.78 && Math.abs(Math.abs(nx - 0.5) - (ny - 0.4) * 0.2) < 0.012) color = bg;
    return color;
  };
}

function knit(bg, cloth) {
  return (nx, ny) => {
    let color = bg;
    if (inRect(nx, ny, 0.3, 0.22, 0.7, 0.8)) color = cloth;
    if (inCircle(nx, ny, 0.5, 0.24, 0.1)) color = bg;
    if (color === cloth && (Math.floor(nx * 24) + Math.floor(ny * 24)) % 2 === 0) {
      return [cloth[0] - 12, cloth[1] - 8, cloth[2] - 8];
    }
    return color;
  };
}

function jacket(bg, cloth) {
  return (nx, ny) => {
    let color = coat(bg, cloth)(nx, ny);
    if (inRect(nx, ny, 0.34, 0.34, 0.66, 0.42)) color = bg;
    return color;
  };
}

function heroField(bg, band, disc) {
  return (nx, ny) => {
    let color = bg;
    if (ny > 0.62) color = band;
    if (inCircle(nx, ny, 0.62, 0.4, 0.18)) color = disc;
    if (inRect(nx, ny, 0.12, 0.18, 0.4, 0.7)) color = band;
    return color;
  };
}

function bannerField(bg, band) {
  return (nx, ny) => {
    if (inRect(nx, ny, 0.08, 0.2, 0.42, 0.8)) return band;
    if (ny > 0.72) return band;
    return bg;
  };
}

function categoryMark(bg, disc) {
  return (nx, ny) => (inCircle(nx, ny, 0.5, 0.46, 0.28) ? disc : bg);
}

function iconMark(nx, ny) {
  let color = ivory;
  if (inRect(nx, ny, 0.18, 0.22, 0.82, 0.8)) color = ink;
  if (inRect(nx, ny, 0.24, 0.36, 0.76, 0.74)) color = sand;
  if (inRect(nx, ny, 0.3, 0.44, 0.48, 0.68)) color = clay;
  if (inRect(nx, ny, 0.52, 0.44, 0.7, 0.68)) color = olive;
  return color;
}

const catalogDir = path.join(root, 'assets', 'catalog');
fs.mkdirSync(catalogDir, { recursive: true });

const products = [
  ['peca-camisa-linho', 300, 400, shirt(paper, sand)],
  ['peca-calca-reta', 300, 400, pants(paper, olive)],
  ['peca-vestido-midi', 300, 400, dress(paper, sky)],
  ['peca-casaco-curto', 300, 400, coat(paper, clay)],
  ['peca-camisa-listrada', 300, 400, stripeShirt(paper, ivory, sky)],
  ['peca-calca-ampla', 300, 400, pants(paper, coal)],
  ['peca-vestido-alca', 300, 400, dress(paper, blush)],
  ['peca-jaqueta-leve', 300, 400, jacket(paper, moss)],
  ['peca-saia-prego', 300, 400, skirt(paper, sand)],
  ['peca-tricot-areia', 300, 400, knit(paper, linen)],
  ['cat-camisas', 200, 200, categoryMark(paper, sand)],
  ['cat-calcas', 200, 200, categoryMark(paper, olive)],
  ['cat-vestidos', 200, 200, categoryMark(paper, sky)],
  ['cat-casacos', 200, 200, categoryMark(paper, clay)],
  ['hero-verao', 320, 400, heroField(sand, sky, ivory)],
  ['hero-noite', 320, 400, heroField(night, coal, clay)],
  ['hero-linho', 320, 400, heroField(linen, sand, ivory)],
  ['banner-linho', 640, 360, bannerField(linen, sand)],
];

for (const [name, w, h, paint] of products) {
  fs.writeFileSync(path.join(catalogDir, `${name}.png`), png(w, h, paint));
}

fs.writeFileSync(path.join(root, 'assets', 'icon.png'), png(256, 256, iconMark));
fs.writeFileSync(path.join(root, 'assets', 'splash-icon.png'), png(256, 256, iconMark));
fs.writeFileSync(path.join(root, 'assets', 'favicon.png'), png(48, 48, iconMark));
fs.writeFileSync(path.join(root, 'assets', 'android-icon-foreground.png'), png(256, 256, iconMark));
fs.writeFileSync(path.join(root, 'assets', 'android-icon-background.png'), png(256, 256, () => ivory));
fs.writeFileSync(path.join(root, 'assets', 'android-icon-monochrome.png'), png(256, 256, iconMark));

console.log(`placeholders: ${products.length} catalog images`);
