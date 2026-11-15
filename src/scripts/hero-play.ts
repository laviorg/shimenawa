import { craneNode } from '../lib/crane';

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

function startHero(heroEl: HTMLElement, magnetEl: HTMLElement, ropeEl: HTMLElement, flockEl: HTMLElement): void {
  const papers = [...ropeEl.querySelectorAll<SVGElement>('.shide')];
  const mobileQuery = window.matchMedia('(max-width: 799px)');
  let amountX = 0;
  let amountY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let lastClientX = window.innerWidth / 2;
  let lastClientY = window.innerHeight / 2;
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
      const sizeFactor = mobile ? 0.145 + Math.random() * 0.04 : 0.042 + Math.random() * 0.028;
      const size = Math.round(sizeFactor * width);
      const travel = stage * 0.5 - size * 0.5 - Math.random() * stage * 0.15;
      const angle = (Math.PI * 2 * index + Math.random() * Math.PI * 2) / count;
      const dx = travel * Math.cos(angle) + (Math.random() - 0.5) * stage * 0.2;
      const dy = travel * Math.sin(angle) + (Math.random() - 0.5) * stage * 0.2;
      const duration = 1.25 + Math.random() * 0.5;
      const endScale = Math.random() * 0.125;
      const node = document.createElement('span');
      node.className = 'burst-crane';
      const face = document.createElement('span');
      face.className = 'crane-face';
      face.style.setProperty('--face', dx < 0 ? '-1' : '1');
      node.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      node.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      node.style.setProperty('--size', `${size}px`);
      node.style.setProperty('--dur', `${duration.toFixed(3)}s`);
      node.style.setProperty('--end', endScale.toFixed(3));
      node.style.setProperty('--delay', `${(Math.random() * 0.0125).toFixed(4)}s`);
      const bird = craneNode();
      const phase = `-${(Math.random() * 260).toFixed(0)}ms`;
      const sheet = bird.querySelector<HTMLElement>('.crane-sheet');
      const bob = bird.querySelector<HTMLElement>('.crane-bob');
      if (sheet) sheet.style.animationDelay = phase;
      if (bob) bob.style.animationDelay = phase;
      face.append(bird);
      node.append(face);
      node.addEventListener('animationend', (event) => {
        if (event.animationName === 'crane-move') node.remove();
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
    lastClientX = clientX;
    lastClientY = clientY;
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

  // Click/drag end restores tsuru burst (como estava). Hover chiclete stretch
  // stays while the pointer is on the rope; pointerleave also bursts on unstick.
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
      // Tap without drag: burst like the original live behavior.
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

  // Unstick from the rope: hover chiclete ends here; also burst on desgrudar
  // (in addition to click/tap/drag finish above).
  heroEl.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch' || mode === 'drag') return;
    if (!hovering) return;
    hovering = false;
    // Prefer last in-bounds pointer; leave events can report coords outside the hero.
    const x = Number.isFinite(event.clientX) ? event.clientX : lastClientX;
    const y = Number.isFinite(event.clientY) ? event.clientY : lastClientY;
    burst(levelFor(x, y));
    beginReturn();
  });

  magnetEl.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  const markOff = (): void => {
    heroEl.classList.toggle('is-off', !onscreen || !tabOn);
  };

  const observer = new IntersectionObserver(([entry]) => {
    onscreen = entry?.isIntersecting ?? false;
    markOff();
    if (onscreen) wake();
  });
  observer.observe(heroEl);

  document.addEventListener('visibilitychange', () => {
    tabOn = document.visibilityState !== 'hidden';
    markOff();
    if (tabOn) wake();
  });

  heroEl.dataset.play = 'ready';
}

if (hero && magnet && rope && flock && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  startHero(hero, magnet, rope, flock);
}

export {};
