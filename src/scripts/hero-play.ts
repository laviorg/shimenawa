const SLICES: ReadonlyArray<readonly [number, number]> = [
  [0, 0.128],
  [0.134, 0.244],
  [0.252, 0.288],
  [0.294, 0.436],
  [0.442, 0.532],
  [0.536, 0.648],
  [0.65, 0.76],
  [0.758, 0.88],
  [0.878, 1],
];

const hero = document.querySelector<HTMLElement>('[data-hero]');
const magnet = hero?.querySelector<HTMLElement>('[data-hero-magnet]') ?? null;
const mark = hero?.querySelector<HTMLElement>('[data-hero-mark]') ?? null;
const rope = hero?.querySelector<HTMLElement>('[data-hero-rope]') ?? null;

function startHero(hero: HTMLElement, magnet: HTMLElement, mark: HTMLElement, rope: HTMLElement): void {
  const cord = rope.querySelector<SVGElement>('.rope-cord');
  const papers = [...rope.querySelectorAll<SVGElement>('.shide')];
  const letterRoot = mark.querySelector<HTMLElement>('[data-hero-letters]');
  let letters: HTMLElement[] = [];
  let built = false;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let tx = 0;
  let ty = 0;
  let rot = 0;
  let vrot = 0;
  let trot = 0;
  let clickSign = 1;
  let raf = 0;
  let onscreen = true;
  let tabOn = document.visibilityState !== 'hidden';
  let hovering = false;
  let dragging = false;
  let sliced = false;
  let mode: 'idle' | 'pending' | 'drag' = 'idle';
  let pressTimer = 0;
  let originX = 0;
  let originY = 0;
  let touch = false;
  let tiltTimer = 0;

  function buildLetters(): void {
    if (built || !letterRoot) return;
    built = true;
    const fragment = document.createDocumentFragment();
    for (const [start, end] of SLICES) {
      const el = document.createElement('span');
      el.className = 'hero-letter';
      const left = Math.max(0, start - 0.002);
      const right = Math.min(1, end + 0.002);
      el.style.clipPath = `inset(0 ${(1 - right) * 100}% 0 ${left * 100}%)`;
      el.style.transformOrigin = `${((start + end) / 2) * 100}% 62%`;
      fragment.append(el);
    }
    letterRoot.append(fragment);
    letters = [...letterRoot.children] as HTMLElement[];
  }

  function rubber(dx: number, dy: number, cap: number): { x: number; y: number } {
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) return { x: 0, y: 0 };
    const pulled = cap * (1 - Math.exp(-dist / (cap * 1.35)));
    const scale = pulled / dist;
    return { x: dx * scale, y: dy * scale };
  }

  function aim(clientX: number, clientY: number, cap: number): void {
    const rect = magnet.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2 - x);
    const dy = clientY - (rect.top + rect.height / 2 - y);
    const next = rubber(dx, dy, cap);
    tx = next.x;
    ty = next.y;
    const sign = dx === 0 ? clickSign : dx > 0 ? 1 : -1;
    const max = cap > 30 ? 9 : 3;
    const amount = cap > 30 && Math.abs(dx) < 10 ? 1 : Math.min(1, Math.abs(dx) / 48);
    trot = sign * max * amount;
    wake();
  }

  function poseRope(now: number): void {
    const pull = Math.min(1, Math.hypot(x, y) / 60);
    if (cord) cord.style.transform = `rotate(${(x * 0.16).toFixed(2)}deg)`;
    papers.forEach((paper, index) => {
      const swing = x * 0.05 * (index - 2) + Math.sin(now / 260 + index * 0.85) * (1.4 + pull * 10);
      paper.style.transform = `rotate(${swing.toFixed(2)}deg)`;
    });
  }

  function poseLetters(): void {
    const pull = Math.min(1, Math.hypot(x, y) / 48);
    const mid = (letters.length - 1) / 2;
    letters.forEach((el, index) => {
      const fromMid = index - mid;
      const wave = Math.sin(index * 0.85 + x * 0.05);
      const letterRot = fromMid * x * 0.14 + wave * 12 * pull;
      const oy = wave * 11 * pull + fromMid * y * 0.035;
      const ox = fromMid * x * 0.055;
      el.style.transform = `translate3d(${ox.toFixed(2)}px, ${oy.toFixed(2)}px, 0) rotate(${letterRot.toFixed(2)}deg)`;
    });
  }

  function clearPose(): void {
    magnet.style.transform = '';
    if (cord) cord.style.transform = '';
    papers.forEach((paper) => {
      paper.style.transform = '';
    });
    letters.forEach((el) => {
      el.style.transform = '';
    });
    mark.classList.remove('is-sliced');
    hero.classList.remove('is-magnetic');
  }

  function frame(now: number): void {
    raf = 0;
    vx = (vx + (tx - x) * 0.2) * 0.75;
    vy = (vy + (ty - y) * 0.2) * 0.75;
    vrot = (vrot + (trot - rot) * 0.2) * 0.75;
    x += vx;
    y += vy;
    rot += vrot;
    const energy = Math.hypot(tx, ty, x, y, vx, vy, rot, vrot, trot);
    if (!dragging && !hovering && energy < 0.35) {
      x = 0;
      y = 0;
      vx = 0;
      vy = 0;
      rot = 0;
      vrot = 0;
      trot = 0;
      sliced = false;
      clearPose();
      return;
    }
    magnet.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    hero.classList.add('is-magnetic');
    poseRope(now);
    if (sliced) {
      mark.classList.add('is-sliced');
      poseLetters();
    }
    if (onscreen && tabOn) raf = requestAnimationFrame(frame);
  }

  function wake(): void {
    if (raf !== 0 || !onscreen || !tabOn) return;
    raf = requestAnimationFrame(frame);
  }

  function beginDrag(event: PointerEvent): void {
    window.clearTimeout(pressTimer);
    mode = 'drag';
    dragging = true;
    sliced = true;
    hovering = false;
    const rect = magnet.getBoundingClientRect();
    const localX = event.clientX - (rect.left + rect.width / 2 - x);
    clickSign = localX >= 0 ? 1 : -1;
    trot = clickSign * 9;
    buildLetters();
    window.clearTimeout(tiltTimer);
    hero.classList.add('is-dragging');
    try {
      magnet.setPointerCapture(event.pointerId);
    } catch {
      /* The pointer can already be gone if the long-press timer loses the race. */
    }
    aim(event.clientX, event.clientY, 60);
  }

  function finish(): void {
    window.clearTimeout(pressTimer);
    window.clearTimeout(tiltTimer);
    const click = Math.hypot(tx, ty) < 14 && Math.hypot(x, y) < 24;
    mode = 'idle';
    dragging = false;
    hovering = false;
    touch = false;
    hero.classList.remove('is-pulled', 'is-dragging');
    tx = 0;
    ty = 0;
    trot = click ? clickSign * 9 : 0;
    if (click) {
      tiltTimer = window.setTimeout(() => {
        if (!dragging) {
          trot = 0;
          wake();
        }
      }, 220);
    }
    wake();
  }

  magnet.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    touch = event.pointerType === 'touch';
    originX = event.clientX;
    originY = event.clientY;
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

  hero.addEventListener(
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
        const moved = Math.hypot(event.clientX - originX, event.clientY - originY);
        if (moved > 8) hero.classList.add('is-pulled');
        aim(event.clientX, event.clientY, 60);
        return;
      }
      if (event.pointerType === 'touch') return;
      hovering = true;
      aim(event.clientX, event.clientY, 18);
    },
    { passive: false },
  );

  hero.addEventListener('pointerleave', () => {
    hovering = false;
    if (mode !== 'drag') {
      tx = 0;
      ty = 0;
      trot = 0;
      wake();
    }
  });

  hero.addEventListener('pointerup', () => {
    finish();
  });

  hero.addEventListener('pointercancel', () => {
    finish();
  });

  magnet.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  const observer = new IntersectionObserver(([entry]) => {
    onscreen = entry?.isIntersecting ?? false;
    if (onscreen) wake();
  });
  observer.observe(hero);

  document.addEventListener('visibilitychange', () => {
    tabOn = document.visibilityState !== 'hidden';
    if (tabOn) wake();
  });

  hero.dataset.play = 'ready';
}

if (hero && magnet && mark && rope && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  startHero(hero, magnet, mark, rope);
}

export {};
