import { markInner } from './mark.ts';

const INK = '#231815';
const RED = '#E60012';
const GOLD = '#D6B569';

function frame(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" aria-hidden="true" focusable="false"><rect width="1200" height="675" fill="#FFFFFF"/>${inner}</svg>`;
}

export const covers: Record<string, string> = {
  'o-que-e-shimenawa': frame(
    `<g transform="translate(300,175)">${markInner()}</g>`,
  ),
  'omamori-tipos-e-significado': frame(`
    <rect x="470" y="168" width="260" height="340" rx="40" fill="${INK}"/>
    <rect x="555" y="108" width="90" height="78" rx="14" fill="${INK}"/>
    <circle cx="600" cy="104" r="26" fill="none" stroke="${INK}" stroke-width="14"/>
    <circle cx="600" cy="340" r="34" fill="${RED}"/>
  `),
  'kitsune-a-raposa-do-japao': frame(`
    <polygon points="430,430 520,150 610,430" fill="${INK}"/>
    <polygon points="590,430 680,150 770,430" fill="${INK}"/>
    <path d="M760 450 C 980 470, 1020 250, 880 210" fill="none" stroke="${INK}" stroke-width="36" stroke-linecap="round"/>
  `),
  'kappa-o-yokai-dos-rios': frame(`
    <ellipse cx="600" cy="168" rx="92" ry="26" fill="none" stroke="${INK}" stroke-width="16"/>
    <ellipse cx="600" cy="168" rx="48" ry="12" fill="${GOLD}"/>
    <circle cx="600" cy="390" r="168" fill="${INK}"/>
    <rect x="500" y="430" width="70" height="16" rx="8" fill="#FFFFFF"/>
    <rect x="630" y="430" width="70" height="16" rx="8" fill="#FFFFFF"/>
  `),
  'yuki-onna-a-mulher-da-neve': frame(`
    <circle cx="600" cy="168" r="58" fill="${INK}"/>
    <rect x="556" y="230" width="88" height="340" rx="44" fill="${INK}"/>
    <rect x="250" y="190" width="150" height="10" rx="5" fill="${INK}"/>
    <rect x="800" y="280" width="190" height="10" rx="5" fill="${INK}"/>
    <rect x="220" y="430" width="110" height="10" rx="5" fill="${INK}"/>
    <rect x="860" y="500" width="80" height="10" rx="5" fill="${GOLD}"/>
  `),
  'tengu-guardioes-das-montanhas': frame(`
    <circle cx="500" cy="340" r="140" fill="${INK}"/>
    <rect x="610" y="314" width="280" height="48" rx="24" fill="${INK}"/>
    <rect x="548" y="500" width="22" height="90" rx="10" fill="${INK}"/>
    <ellipse cx="559" cy="490" rx="78" ry="42" fill="${INK}"/>
    <path d="M500 250 l18 36" stroke="${RED}" stroke-width="10" stroke-linecap="round"/>
  `),
  'maneki-neko-o-gato-da-sorte': frame(`
    <circle cx="560" cy="390" r="150" fill="${INK}"/>
    <polygon points="450,300 500,140 560,300" fill="${INK}"/>
    <polygon points="590,300 650,140 710,300" fill="${INK}"/>
    <g transform="rotate(-28 700 360)">
      <rect x="682" y="250" width="42" height="180" rx="21" fill="${INK}"/>
    </g>
    <circle cx="560" cy="545" r="26" fill="${GOLD}"/>
  `),
  'daruma-significado-e-tradicao': frame(`
    <circle cx="600" cy="350" r="210" fill="${INK}"/>
    <circle cx="520" cy="330" r="32" fill="${RED}"/>
    <circle cx="690" cy="330" r="32" fill="none" stroke="#FFFFFF" stroke-width="10"/>
    <path d="M470 270 Q530 246 575 278" fill="none" stroke="${GOLD}" stroke-width="10" stroke-linecap="round"/>
    <path d="M630 278 Q690 246 740 274" fill="none" stroke="${GOLD}" stroke-width="10" stroke-linecap="round"/>
  `),
  'ofuda-o-talisma-dos-santuarios': frame(`
    <rect x="545" y="70" width="110" height="530" rx="4" fill="${INK}"/>
    <polygon points="545,70 600,150 655,70" fill="#FFFFFF"/>
    <circle cx="600" cy="300" r="22" fill="${RED}"/>
    <rect x="586" y="360" width="28" height="150" fill="#FFFFFF"/>
  `),
  'amaterasu-mitologia-xintoista': frame(`
    <circle cx="600" cy="337" r="168" fill="${INK}"/>
    <circle cx="600" cy="337" r="108" fill="#FFFFFF"/>
    <circle cx="600" cy="337" r="78" fill="none" stroke="${GOLD}" stroke-width="12"/>
    <g fill="${INK}">
      <rect x="582" y="70" width="36" height="70" rx="18"/>
      <rect x="582" y="535" width="36" height="70" rx="18"/>
      <rect x="180" y="319" width="70" height="36" rx="18"/>
      <rect x="950" y="319" width="70" height="36" rx="18"/>
    </g>
  `),
  'torii-o-portao-sagrado': frame(`
    <rect x="330" y="150" width="540" height="36" rx="4" fill="${INK}"/>
    <rect x="390" y="214" width="420" height="26" fill="${INK}"/>
    <rect x="455" y="150" width="42" height="400" fill="${INK}"/>
    <rect x="703" y="150" width="42" height="400" fill="${INK}"/>
    <rect x="330" y="150" width="28" height="18" fill="${RED}"/>
    <rect x="842" y="150" width="28" height="18" fill="${RED}"/>
  `),
  'oni-os-demonios-do-folclore-japones': frame(`
    <circle cx="600" cy="380" r="175" fill="${INK}"/>
    <polygon points="470,280 520,90 575,270" fill="${INK}"/>
    <polygon points="730,280 680,90 625,270" fill="${INK}"/>
    <rect x="515" y="360" width="46" height="46" fill="#FFFFFF"/>
    <rect x="645" y="360" width="46" height="46" fill="#FFFFFF"/>
    <rect x="860" y="250" width="36" height="250" rx="16" fill="${INK}"/>
    <circle cx="878" cy="250" r="34" fill="${RED}"/>
  `),
};

export function coverSvg(id: string): string {
  const svg = covers[id];
  if (!svg) {
    throw new Error(`Capa ausente para a matéria "${id}". Adicione o motivo em src/lib/covers.ts.`);
  }
  return svg;
}

export function logoSvg(size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" fill="#F7F6F3"/>
    <g transform="translate(${size * 0.12} ${size * 0.34}) scale(${(size * 0.76) / 400})">${markInner()}</g>
  </svg>`;
}
