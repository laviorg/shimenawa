/** Original flat red-crowned crane. Drawn for this site, not traced from another illustration. */

export const craneInner = `
  <g class="crane-wing crane-wing-far">
    <path fill="#f4f0e6" stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round" d="M74 46C56 34 30 14 18 26C30 36 56 48 76 50C80 48 78 47 74 46Z"></path>
    <path fill="#1a1a1a" d="M28 20C14 16 8 32 22 38C26 30 28 24 28 20Z"></path>
  </g>
  <path fill="#fffdf8" stroke="#1a1a1a" stroke-width="4" stroke-linejoin="round" d="M46 58L20 46L30 62L18 74L50 68Z"></path>
  <g fill="none" stroke="#1a1a1a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M58 80C40 92 22 96 8 94"></path>
    <path d="M8 94l-5 4"></path>
    <path d="M70 82C50 96 28 102 12 100"></path>
    <path d="M12 100l-4 5"></path>
  </g>
  <path fill="#fffdf8" stroke="#1a1a1a" stroke-width="4.4" stroke-linejoin="round" d="M40 64C38 44 56 34 80 36C104 34 118 48 112 66C106 84 84 92 62 86C46 82 40 76 40 64Z"></path>
  <g class="crane-wing crane-wing-near">
    <path fill="#fffdf8" stroke="#1a1a1a" stroke-width="4.4" stroke-linejoin="round" d="M82 52C66 44 36 24 24 36C38 46 64 58 84 58C88 56 86 54 82 52Z"></path>
    <path fill="#1a1a1a" d="M34 30C18 24 14 40 28 46C32 38 34 33 34 30Z"></path>
  </g>
  <path fill="#1a1a1a" d="M100 60C112 54 120 44 122 34C132 42 124 56 110 64C104 68 100 66 100 60Z"></path>
  <circle cx="128" cy="34" r="14.5" fill="#fffdf8" stroke="#1a1a1a" stroke-width="4.2"></circle>
  <path fill="#e10600" d="M120 24C125 12 142 13 146 26C136 20 128 20 120 24Z"></path>
  <circle cx="134" cy="35" r="2" fill="#1a1a1a"></circle>
  <path fill="#2c2622" stroke="#1a1a1a" stroke-width="1.5" stroke-linejoin="round" d="M140 34L156 38.5L140 44Z"></path>
`;

export function craneSvg(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'crane-svg');
  svg.setAttribute('viewBox', '0 0 164 110');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = craneInner;
  return svg;
}
