import { readFileSync, readdirSync, unlinkSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';

const ogDir = new URL('../public/og/', import.meta.url);
const coverDir = new URL('../src/assets/covers/', import.meta.url);
mkdirSync(ogDir, { recursive: true });

const coverFiles = readdirSync(coverDir).filter((name) => name.endsWith('.jpg')).sort();
if (coverFiles.length === 0) {
  throw new Error('Nenhuma capa em src/assets/covers.');
}

for (const name of readdirSync(ogDir)) {
  if (name.endsWith('.png') && name !== 'default.png') {
    unlinkSync(new URL(name, ogDir));
  }
}

for (const name of coverFiles) {
  const id = basename(name, '.jpg');
  const jpg = await sharp(readFileSync(new URL(name, coverDir)))
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();
  const meta = await sharp(jpg).metadata();
  if (meta.width !== 1200 || meta.height !== 630) {
    throw new Error(`OG de ${id} saiu ${meta.width}x${meta.height}, esperado 1200x630.`);
  }
  writeFileSync(new URL(`${id}.jpg`, ogDir), jpg);
}

const INK = '#231815';
const CREAM = '#F7F6F3';
const GOLD = '#D6B569';

function png(svg, width) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
}

function readMark(file) {
  const svg = readFileSync(new URL(file, import.meta.url), 'utf8');
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) {
    throw new Error(`viewBox ausente em ${file}`);
  }
  const [, , width, height] = viewBox.split(/\s+/).map(Number);
  const paths = [...svg.matchAll(/<path d="([^"]+)"\/>/g)].map((match) => match[1]);
  if (paths.length === 0) {
    throw new Error(`nenhum traço em ${file}`);
  }
  return { width, height, paths };
}

function placed(mark, x, y, scale, fill) {
  const body = mark.paths.map((d) => `<path d="${d}"/>`).join('');
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
}

const wordmark = readMark('../src/assets/brand/wordmark.svg');
const monogram = readMark('../src/assets/brand/monogram-s.svg');

const ogWidth = 1200;
const ogCanvas = 630;
const ogScale = 1020 / wordmark.width;
const ogHeight = wordmark.height * ogScale;
const ogY = (ogCanvas - ogHeight) / 2 - 16;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${ogWidth}" height="${ogCanvas}" viewBox="0 0 ${ogWidth} ${ogCanvas}">
  <rect width="${ogWidth}" height="${ogCanvas}" fill="${CREAM}"/>
  ${placed(wordmark, 90, ogY, ogScale, INK)}
  <rect x="570" y="${ogY + ogHeight + 22}" width="60" height="3" fill="${GOLD}"/>
</svg>`;
const ogPng = png(og, ogWidth);
const ogMeta = await sharp(ogPng).metadata();
if (ogMeta.width !== 1200 || ogMeta.height !== 630) {
  throw new Error(`OG padrão saiu ${ogMeta.width}x${ogMeta.height}, esperado 1200x630.`);
}
writeFileSync(new URL('default.png', ogDir), ogPng);

const logoWidth = 1200;
const logoHeight = 180;
const logoScale = 1120 / wordmark.width;
const logoRenderH = wordmark.height * logoScale;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="${logoWidth}" height="${logoHeight}" viewBox="0 0 ${logoWidth} ${logoHeight}">
  ${placed(wordmark, (logoWidth - wordmark.width * logoScale) / 2, (logoHeight - logoRenderH) / 2, logoScale, INK)}
</svg>`;
writeFileSync(new URL('../public/logo.png', import.meta.url), png(logo, logoWidth));

const square = 512;
const squareScale = (square * 0.9) / wordmark.width;
const squareH = wordmark.height * squareScale;
const squareSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${square}" height="${square}" viewBox="0 0 ${square} ${square}">
  <rect width="${square}" height="${square}" fill="${CREAM}"/>
  ${placed(wordmark, (square - wordmark.width * squareScale) / 2, (square - squareH) / 2, squareScale, INK)}
</svg>`;
writeFileSync(new URL('../public/logo-512.png', import.meta.url), png(squareSvg, square));

const mark192 = 192;
const mark192Scale = (mark192 * 0.9) / wordmark.width;
const mark192H = wordmark.height * mark192Scale;
const mark192Svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${mark192}" height="${mark192}" viewBox="0 0 ${mark192} ${mark192}">
  <rect width="${mark192}" height="${mark192}" fill="${CREAM}"/>
  ${placed(wordmark, (mark192 - wordmark.width * mark192Scale) / 2, (mark192 - mark192H) / 2, mark192Scale, INK)}
</svg>`;
writeFileSync(new URL('../public/logo-192.png', import.meta.url), png(mark192Svg, mark192));

const touch = 180;
const touchScale = touch / monogram.width;
const touchSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${touch}" height="${touch}" viewBox="0 0 ${touch} ${touch}">
  <rect width="${touch}" height="${touch}" fill="${CREAM}"/>
  ${placed(monogram, 0, 0, touchScale, INK)}
</svg>`;
writeFileSync(new URL('../public/apple-touch-icon.png', import.meta.url), png(touchSvg, touch));

function icoFromPngs(pngs) {
  const count = pngs.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  const directory = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;
  const parts = [header, directory];
  pngs.forEach((image, index) => {
    const entry = index * 16;
    directory.writeUInt8(image.size >= 256 ? 0 : image.size, entry);
    directory.writeUInt8(image.size >= 256 ? 0 : image.size, entry + 1);
    directory.writeUInt8(0, entry + 2);
    directory.writeUInt8(0, entry + 3);
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.buffer.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += image.buffer.length;
    parts.push(image.buffer);
  });
  return Buffer.concat(parts);
}

const iconSizes = [16, 32, 48];
const iconPngs = iconSizes.map((size) => {
  const scale = size / monogram.width;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="${CREAM}"/>
    ${placed(monogram, 0, 0, scale, INK)}
  </svg>`;
  return { size, buffer: Buffer.from(png(svg, size)) };
});
const ico = icoFromPngs(iconPngs);
if (ico.readUInt16LE(0) !== 0 || ico.readUInt16LE(2) !== 1) {
  throw new Error('favicon.ico não saiu no formato ICO.');
}
writeFileSync(new URL('../public/favicon.ico', import.meta.url), ico);

console.log(`capas: ${coverFiles.length}`);
