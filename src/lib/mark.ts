export const markViewBox = '0 28 400 196';

export function markInner(red = '#E60012'): string {
  return `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 70 L42 70" stroke="#231815" stroke-width="10"/>
      <path d="M8 48 L40 60" stroke="#231815" stroke-width="10"/>
      <path d="M8 92 L40 80" stroke="#231815" stroke-width="10"/>
      <path d="M396 70 L358 70" stroke="#231815" stroke-width="10"/>
      <path d="M392 48 L360 60" stroke="#231815" stroke-width="10"/>
      <path d="M392 92 L360 80" stroke="#231815" stroke-width="10"/>
      <path d="M36 66 H364" stroke="#231815" stroke-width="22"/>
      <path d="M108 84 l18 28 -18 28 18 28" stroke="#231815" stroke-width="14"/>
      <path d="M186 84 l18 32 -18 32 18 32 -18 28" stroke="${red}" stroke-width="14"/>
      <path d="M264 84 l18 28 -18 28 18 28" stroke="#231815" stroke-width="14"/>
    </g>`;
}
