/** The crane is the original drawing, played as a two-frame sprite. */

export const craneMarkup = '<span class="crane-bob"><span class="crane-sheet"></span></span>';

export function craneNode(): HTMLElement {
  const fit = document.createElement('span');
  fit.className = 'crane-fit';
  fit.innerHTML = craneMarkup;
  return fit;
}
