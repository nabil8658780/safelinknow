import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const svg = fs.readFileSync(path.join(root, 'public', 'icon.svg'));

const targets = [
  ['icon-48x48.png', 48],
  ['icon-96x96.png', 96],
  ['icon-144x144.png', 144],
  ['icon-192x192.png', 192],
  ['icon-512x512.png', 512],
  ['apple-touch-icon.png', 180],
];

for (const [name, size] of targets) {
  await sharp(svg, { density: 512 })
    .resize(size, size)
    .png()
    .toFile(path.join(root, 'public', name));
  console.log('wrote', name);
}

// favicon.ico (PNG-in-ICO with 16/32/48 sizes)
const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((s) => sharp(svg, { density: 512 }).resize(s, s).png().toBuffer())
);
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const entries = pngs.map((buf, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(sizes[i], 0);
  e.writeUInt8(sizes[i], 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(buf.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += buf.length;
  return e;
});
fs.writeFileSync(path.join(root, 'public', 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));
console.log('wrote favicon.ico');

// OG default image (1200x630)
const logo = await sharp(svg, { density: 512 }).resize(260, 260).png().toBuffer();
const ogSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0B1220"/><stop offset="1" stop-color="#0F2A33"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="520" y="290" font-family="Arial, Helvetica, sans-serif" font-size="92" font-weight="800" fill="#FFFFFF">Safe<tspan fill="#38BDF8">Link</tspan><tspan fill="#34D399">Now</tspan></text>
  <text x="522" y="360" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#CBD5E1">Facebook-safe URL shortener, PDF tools,</text>
  <text x="522" y="408" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="#CBD5E1">video downloader &amp; AI video clipper</text>
  <text x="522" y="480" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#34D399">safelinknow.xyz</text>
</svg>`);
await sharp(ogSvg)
  .composite([{ input: logo, left: 190, top: 185 }])
  .png()
  .toFile(path.join(root, 'public', 'og-default.png'));
console.log('wrote og-default.png');

