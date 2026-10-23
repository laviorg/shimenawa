const hero = document.querySelector<HTMLElement>('[data-hero]');
const magnet = hero?.querySelector<HTMLElement>('[data-hero-magnet]') ?? null;
const rope = hero?.querySelector<HTMLElement>('[data-hero-rope]') ?? null;
const flock = hero?.querySelector<HTMLElement>('[data-hero-ducks]') ?? null;

type Level = 0 | 1 | 2 | 3 | 4;

const AREA = { item2: 1550, item3: 1303, item4: 989, item5: 680 } as const;

function countRange(level: Level, mobile: boolean): readonly [number, number] {
  switch (level) {
    case 0:
      return mobile ? [15, 20] : [10, 15];
    case 1:
      return mobile ? [15, 20] : [15, 20];
    case 2:
      return mobile ? [20, 30] : [20, 25];
    case 3:
      return mobile ? [20, 30] : [25, 30];
    case 4:
      return mobile ? [30, 40] : [35, 40];
    default: {
      const neverLevel: never = level;
      return neverLevel;
    }
  }
}

function elasticOut(t: number): number {
  if (t === 0 || t === 1) return t;
  const period = 0.4;
  const amplitude = 1;
  const shift = (period / (2 * Math.PI)) * Math.asin(1 / amplitude);
  return amplitude * 2 ** (-10 * t) * Math.sin(((t - shift) * (2 * Math.PI)) / period) + 1;
}

function svgEl(name: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function duckGraphic(hen: boolean, wing: 0 | 1): SVGSVGElement {
  const svg = svgEl('svg', { viewBox: '0 0 72 40', fill: 'none' }) as SVGSVGElement;
  const body = hen ? '#b7a48c' : '#c4b49a';
  const breast = hen ? '#7a5534' : '#8a4030';
  const wingFill = hen ? '#a89884' : '#a3988c';
  const spec = hen ? '#3e5348' : '#2c4a6e';
  const head = hen ? '#6d4a2e' : '#246b38';
  const beak = hen ? '#d9922e' : '#e09a28';
  const wingPath =
    wing === 0
      ? 'M20 21c8-4 20-4 30 2-3 5-16 8-28 5-2-2-3-5-2-7Z'
      : 'M18 18c10-9 24-8 34-1-2 4-14 6-26 3-4-1-7-2-8-2Z';
  const parts: Array<[string, string, Record<string, string>]> = [
    ['path', '', { fill: '#161616', d: 'M14 22 L1 14 L8 28 Z' }],
    ['path', '', { fill: body, stroke: '#161616', 'stroke-width': '1.4', 'stroke-linejoin': 'round', d: 'M14 22 L2 15 L7 27 Z' }],
    ['path', '', { fill: body, stroke: '#161616', 'stroke-width': '1.4', 'stroke-linejoin': 'round', d: 'M12 23c1-9 14-12 28-10 10 1.4 20 3 24 8 3 7-4 14-16 15C32 37 14 33 12 23Z' }],
    ['path', '', { fill: breast, d: 'M46 16c7-1 14 3 15 9 1 6-5 11-13 10-3-5-4-13-2-19Z' }],
    ['path', '', { fill: wingFill, stroke: '#161616', 'stroke-width': '1.2', 'stroke-linejoin': 'round', d: wingPath }],
    ['path', '', { fill: spec, d: 'M34 21.5h16l-2 4H33Z' }],
    ['path', '', { fill: head, stroke: '#161616', 'stroke-width': '1.4', d: 'M52 8.2a8 8 0 1 1 .1 16 8 8 0 0 1-.1-16Z' }],
    ['path', '', { fill: beak, stroke: '#161616', 'stroke-width': '1.2', 'stroke-linejoin': 'round', d: 'M63 14.6 L72 17.4 L63 20.2 Z' }],
    ['circle', '', { cx: '57.2', cy: '14.4', r: '1.15', fill: '#111' }],
  ];
  for (const [name, , attrs] of parts) svg.append(svgEl(name, attrs));
  return svg;
}

function startHero(heroEl: HTMLElement, magnetEl: HTMLElement, ropeEl: HTMLElement, flockEl: HTMLElement): void {
  const papers = [...ropeEl.querySelectorAll<SVGElement>('.shide')];
  const mobileQuery = window.matchMedia('(max-width: 799px)');
  let amountX = 0;
  let amountY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let hovering = false;
  let dragging = false;
  let mode: 'idle' | 'pending' | 'drag' = 'idle';
  let pressTimer = 0;
  let originX = 0;
  let originY = 0;
  let touch = false;
  let raf = 0;
  let onscreen = true;
  let tabOn = document.visibilityState !== 'hidden';
  let returning = false;
  let returnFrom = { x: 0, y: 0, rot: 0, scale: 1 };
  let returnStart = 0;

  function radii(): { item2: number; item3: number; item4: number; item5: number } {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const aspect = width / Math.max(height, 1);
    const baseAspect = 1440 / 800;
    const scale = aspect > baseAspect ? height / 800 : width / 1440;
    return {
      item2: (AREA.item2 * scale) / 2,
      item3: (AREA.item3 * scale) / 2,
      item4: (AREA.item4 * scale) / 2,
      item5: (AREA.item5 * scale) / 2,
    };
  }

  function levelFor(clientX: number, clientY: number): Level {
    const dist = Math.hypot(Math.abs(clientX - window.innerWidth / 2), Math.abs(clientY - window.innerHeight / 2));
    const rings = radii();
    const stops: readonly number[] = [rings.item5, rings.item4, rings.item3, rings.item2];
    for (let index = 0; index < stops.length; index += 1) {
      const edge = stops[index] ?? Number.POSITIVE_INFINITY;
      if (dist < edge) {
        switch (index) {
          case 0:
            return 0;
          case 1:
            return 1;
          case 2:
            return 2;
          case 3:
            return 3;
          default: {
            const neverIndex: never = index as never;
            return neverIndex;
          }
        }
      }
    }
    return 4;
  }

  function pose(x: number, y: number, rot: number, scale: number): void {
    magnetEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    papers.forEach((paper, index) => {
      const swing = x * 0.08 * (index - 2);
      paper.style.transform = `rotate(${swing.toFixed(2)}deg)`;
    });
  }

  function clearPose(): void {
    magnetEl.style.transform = '';
    papers.forEach((paper) => {
      paper.style.transform = '';
    });
  }

  function readPose(): { x: number; y: number; rot: number; scale: number } {
    const tx = amountX * window.innerWidth * 0.25 * 1.05;
    const ty = amountY * window.innerHeight * 0.25 * 1.05;
    const rot = amountX * amountY * 540 * 0.7;
    const extra = touch && dragging ? 0.125 : 0;
    const scale = 1 + Math.abs(amountX * amountY) * 3 + extra;
    return { x: tx, y: ty, rot, scale };
  }

  function burst(level: Level): void {
    const mobile = mobileQuery.matches;
    const [min, max] = countRange(level, mobile);
    const count = min + Math.floor(Math.random() * (max - min));
    const stage = Math.max(window.innerWidth, window.innerHeight);
    const width = window.innerWidth;
    while (flockEl.childElementCount + count > 80) flockEl.firstElementChild?.remove();
    for (let index = 0; index < count; index += 1) {
      const sizeFactor = mobile ? 0.07 + Math.random() * 0.04 : 0.04 + Math.random() * 0.018;
      const size = Math.round(sizeFactor * width);
      const travel = stage * 0.5 - size * 0.5 - Math.random() * stage * 0.15;
      const angle = (Math.PI * 2 * index + Math.random() * Math.PI * 2) / count;
      const dx = travel * Math.cos(angle) + (Math.random() - 0.5) * stage * 0.2;
      const dy = travel * Math.sin(angle) + (Math.random() - 0.5) * stage * 0.2;
      const duration = 1.25 + Math.random() * 0.5;
      const endScale = Math.random() * 0.125;
      const node = document.createElement('span');
      node.className = 'burst-duck';
      const heading = (Math.atan2(dy, dx) * 180) / Math.PI;
      node.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      node.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      node.style.setProperty('--size', `${size}px`);
      node.style.setProperty('--dur', `${duration.toFixed(3)}s`);
      node.style.setProperty('--end', endScale.toFixed(3));
      node.style.setProperty('--delay', `${(Math.random() * 0.0125).toFixed(4)}s`);
      node.style.setProperty('--rot', `${heading.toFixed(2)}deg`);
      const wing: 0 | 1 = index % 2 === 0 ? 0 : 1;
      node.append(duckGraphic(index % 3 === 1, wing));
      node.addEventListener('animationend', (event) => {
        if (event.animationName === 'duck-move') node.remove();
      });
      flockEl.append(node);
    }
  }

  function frame(now: number): void {
    raf = 0;
    if (returning) {
      const t = Math.min(1, (now - returnStart) / 800);
      const eased = elasticOut(t);
      const x = returnFrom.x * (1 - eased);
      const y = returnFrom.y * (1 - eased);
      const rot = returnFrom.rot * (1 - eased);
      const scale = returnFrom.scale + (1 - returnFrom.scale) * eased;
      if (t >= 1) {
        returning = false;
        amountX = 0;
        amountY = 0;
        clearPose();
        return;
      }
      pose(x, y, rot, scale);
      if (onscreen && tabOn) raf = requestAnimationFrame(frame);
      return;
    }
    const follow = hovering || dragging;
    const destX = follow ? mouseX * 0.4 : 0;
    const destY = follow ? mouseY * 0.4 : 0;
    amountX += (destX - amountX) * 0.3;
    amountY += (destY - amountY) * 0.3;
    const current = readPose();
    const energy = Math.hypot(amountX, amountY, destX, destY);
    if (!follow && energy < 0.004) {
      amountX = 0;
      amountY = 0;
      clearPose();
      return;
    }
    pose(current.x, current.y, current.rot, current.scale);
    if (onscreen && tabOn) raf = requestAnimationFrame(frame);
  }

  function wake(): void {
    if (raf !== 0 || !onscreen || !tabOn) return;
    raf = requestAnimationFrame(frame);
  }

  function setPointer(clientX: number, clientY: number): void {
    mouseX = Math.max(-1, Math.min(1, (2 * clientX - window.innerWidth) / window.innerWidth));
    mouseY = Math.max(-1, Math.min(1, (2 * clientY - window.innerHeight) / window.innerHeight));
  }

  function beginReturn(): void {
    const current = readPose();
    returnFrom = current;
    returnStart = performance.now();
    returning = true;
    hovering = false;
    dragging = false;
    wake();
  }

  function beginDrag(event: PointerEvent): void {
    window.clearTimeout(pressTimer);
    returning = false;
    mode = 'drag';
    dragging = true;
    hovering = false;
    touch = event.pointerType === 'touch';
    heroEl.classList.add('is-dragging');
    setPointer(event.clientX, event.clientY);
    try {
      magnetEl.setPointerCapture(event.pointerId);
    } catch {
      /* The pointer can already be gone if the long-press timer loses the race. */
    }
    wake();
  }

  function finish(clientX: number, clientY: number, spawn: boolean): void {
    window.clearTimeout(pressTimer);
    const wasDrag = mode === 'drag';
    mode = 'idle';
    dragging = false;
    hovering = false;
    touch = false;
    heroEl.classList.remove('is-dragging');
    if (spawn && wasDrag) burst(levelFor(clientX, clientY));
    beginReturn();
  }

  magnetEl.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    originX = event.clientX;
    originY = event.clientY;
    touch = event.pointerType === 'touch';
    if (!touch) {
      event.preventDefault();
      beginDrag(event);
      return;
    }
    mode = 'pending';
    pressTimer = window.setTimeout(() => {
      if (mode !== 'pending') return;
      beginDrag(event);
    }, 280);
  });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (mode === 'pending') {
        const dx = event.clientX - originX;
        const dy = event.clientY - originY;
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
          window.clearTimeout(pressTimer);
          mode = 'idle';
          return;
        }
        if (!(Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy))) return;
        beginDrag(event);
      }
      if (mode === 'drag') {
        if (touch) event.preventDefault();
        setPointer(event.clientX, event.clientY);
        wake();
        return;
      }
      if (event.pointerType === 'touch' || returning) return;
      if (!heroEl.contains(event.target as Node)) return;
      hovering = true;
      setPointer(event.clientX, event.clientY);
      wake();
    },
    { passive: false },
  );

  window.addEventListener('pointerup', (event) => {
    if (mode === 'pending') {
      window.clearTimeout(pressTimer);
      mode = 'idle';
      burst(0);
      return;
    }
    if (mode !== 'drag') return;
    finish(event.clientX, event.clientY, true);
  });

  window.addEventListener('pointercancel', (event) => {
    if (mode === 'idle') return;
    finish(event.clientX, event.clientY, false);
  });

  heroEl.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch' || mode === 'drag') return;
    if (!hovering) return;
    hovering = false;
    beginReturn();
  });

  magnetEl.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  const observer = new IntersectionObserver(([entry]) => {
    onscreen = entry?.isIntersecting ?? false;
    if (onscreen) wake();
  });
  observer.observe(heroEl);

  document.addEventListener('visibilitychange', () => {
    tabOn = document.visibilityState !== 'hidden';
    if (tabOn) wake();
  });

  heroEl.dataset.play = 'ready';
}

if (hero && magnet && rope && flock && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  startHero(hero, magnet, rope, flock);
}

export {};
