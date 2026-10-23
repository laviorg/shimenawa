/** Vector frames of the crane artwork: wings down, a mid flap, and wings up. */

const ink = '#111';
const wing = '#d2d2d2';
const crown = '#e31c23';
const beak = '#f0b000';
const stroke = 9;

function frame(wingPath: string, tipPath: string, underPath: string): string {
  return `
    <path fill="${wing}" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round" d="${underPath}"></path>
    <path fill="#fff" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round" d="M102 112C78 104 58 112 50 124C68 132 90 128 106 118Z"></path>
    <path fill="#fff" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round" d="M92 118C86 86 112 68 150 70C186 66 214 86 208 116C202 146 168 162 132 156C104 150 94 138 92 118Z"></path>
    <path fill="${wing}" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round" d="${wingPath}"></path>
    <path fill="${ink}" d="${tipPath}"></path>
    <path fill="${ink}" d="M168 108C186 98 202 82 200 66C216 78 210 104 188 118C180 124 168 118 168 108Z"></path>
    <path fill="#fff" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round" d="M186 78C182 52 198 36 214 34C230 28 246 42 242 64C248 72 246 98 226 112C206 126 186 104 186 78Z"></path>
    <path fill="${crown}" d="M200 64C206 34 240 32 246 62C230 48 214 48 200 64Z"></path>
    <circle cx="226" cy="74" r="3.2" fill="${ink}"></circle>
    <path fill="${beak}" stroke="${ink}" stroke-width="6.5" stroke-linejoin="round" d="M236 70L270 79L236 92Z"></path>
  `;
}

const downWing = 'M172 100C146 88 100 82 62 98C52 108 58 122 78 124C104 128 142 122 174 112C180 106 178 102 172 100Z';
const downTip = 'M78 96C52 88 40 110 58 124C70 118 80 108 78 96Z';
const downUnder = 'M158 120C124 132 88 128 66 140C86 150 128 146 164 128Z';

const midWing = 'M170 96C140 58 92 22 58 28C48 48 70 70 108 86C138 98 164 104 172 100C178 98 176 96 170 96Z';
const midTip = 'M66 22C42 14 32 38 50 52C60 42 68 30 66 22Z';
const midUnder = 'M160 118C122 136 82 132 58 146C82 156 128 148 166 126Z';

const upWing = 'M166 98C156 52 118 8 78 4C58 18 52 46 72 62C100 82 140 96 168 100C176 100 174 98 166 98Z';
const upTip = 'M86 6C62 4 52 26 68 40C78 28 86 16 86 6Z';
const upUnder = 'M162 116C120 140 76 136 50 152C78 162 126 150 168 124Z';

const frames = [frame(downWing, downTip, downUnder), frame(midWing, midTip, midUnder), frame(upWing, upTip, upUnder), frame(midWing, midTip, midUnder)];

const sheet = frames.map((markup, index) => `<g transform="translate(0 ${index * 168})">${markup}</g>`).join('');

export const craneMarkup = `<span class="crane-bob"><span class="crane-clip"><svg class="crane-sheet" viewBox="0 0 280 672" fill="none" aria-hidden="true">${sheet}</svg></span></span>`;

export function craneNode(): HTMLElement {
  const fit = document.createElement('span');
  fit.className = 'crane-fit';
  fit.innerHTML = craneMarkup;
  return fit;
}
