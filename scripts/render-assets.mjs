import { mkdirSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { coverSvg, covers, logoSvg } from '../src/lib/covers.ts';

const ogDir = new URL('../public/og/', import.meta.url);
mkdirSync(ogDir, { recursive: true });

function png(svg, width) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
}

for (const id of Object.keys(covers)) {
  writeFileSync(new URL(`${id}.png`, ogDir), png(coverSvg(id), 1200));
}

const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <rect width="1200" height="675" fill="#F7F6F3"/>
  <g transform="translate(300,175)">${(await import('../src/lib/mark.ts')).markInner()}</g>
</svg>`;
writeFileSync(new URL('default.png', ogDir), png(mark, 1200));
writeFileSync(new URL('../public/logo-512.png', import.meta.url), png(logoSvg(512), 512));
writeFileSync(new URL('../public/apple-touch-icon.png', import.meta.url), png(logoSvg(180), 180));

console.log(`capas: ${Object.keys(covers).length}`);
