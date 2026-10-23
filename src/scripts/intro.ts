const root = document.documentElement;

// Phase lengths follow the opening measured on the reference site.
const SETTLE_MS = 925;
const HOLD_END_MS = 1100;
const GROW_MS = 1300;
const END_MS = HOLD_END_MS + GROW_MS;
const HEADER_AT_MS = 1200;
const HEADER_MS = 1000;

function elasticOut(amount: number, amplitude: number, period: number): number {
  if (amount <= 0) return 0;
  if (amount >= 1) return 1;
  const shift = (period / (2 * Math.PI)) * Math.asin(1 / amplitude);
  const wave = Math.sin(((amount - shift) * (2 * Math.PI)) / period);
  return amplitude * 2 ** (-10 * amount) * wave + 1;
}

function quartOut(amount: number): number {
  const t = Math.min(1, Math.max(0, amount));
  return 1 - (1 - t) ** 4;
}

function scaleAt(elapsed: number): number {
  if (elapsed <= 0) return 0;
  if (elapsed < SETTLE_MS) {
    return Math.max(0, 0.3 * elasticOut(elapsed / SETTLE_MS, 1, 0.6));
  }
  if (elapsed < HOLD_END_MS) return 0.3;
  if (elapsed < END_MS) {
    const grow = elasticOut((elapsed - HOLD_END_MS) / GROW_MS, 1, 0.3);
    return Math.max(0, 0.3 + 0.7 * grow);
  }
  return 1;
}

function ropeCandidate(): string {
  const slot = window.innerWidth >= 800 ? 640 : Math.min(340, window.innerWidth * 0.88);
  const need = slot * (window.devicePixelRatio || 1);
  const width = need <= 640 ? 640 : need <= 800 ? 800 : 1600;
  return `/shimenawa-rope-${width}.avif`;
}

function preloadRope(href: string): void {
  if (document.head.querySelector(`link[rel="preload"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.type = 'image/avif';
  link.href = href;
  link.setAttribute('fetchpriority', 'high');
  document.head.append(link);
}

async function decodeRope(img: HTMLImageElement | null): Promise<void> {
  const href = img?.currentSrc || ropeCandidate();
  preloadRope(href);
  if (!img) return;
  try {
    await img.decode();
  } catch {
    /* A rejected decode should not hold the opening. */
  }
}

function finishIntro(lockup: HTMLElement, header: HTMLElement | null): void {
  lockup.style.willChange = '';
  lockup.style.transform = '';
  const rope = lockup.querySelector<HTMLElement>('.hero-rope');
  if (rope) rope.style.willChange = '';
  if (header) {
    header.style.transition = 'none';
    header.style.transform = 'none';
  }
  root.classList.remove('is-intro', 'is-intro-reveal');
  if (header) {
    window.requestAnimationFrame(() => {
      header.style.transition = '';
      header.style.transform = '';
    });
  }
  if (root.dataset.introDone === '1') return;
  root.dataset.introDone = '1';
  root.dispatchEvent(new Event('intro:done'));
}

export function startIntro(): void {
  if (!root.classList.contains('is-intro')) return;
  const lockup = document.querySelector<HTMLElement>('.hero-lockup');
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!lockup) {
    root.classList.remove('is-intro', 'is-intro-reveal');
    root.dataset.introDone = '1';
    root.dispatchEvent(new Event('intro:done'));
    return;
  }

  if (header) {
    header.style.transition = 'none';
    header.style.transform = 'translate3d(0, -100%, 0)';
  }
  lockup.style.willChange = 'transform';
  const rope = lockup.querySelector<HTMLElement>('.hero-rope');
  if (rope) rope.style.willChange = 'transform';

  let started = 0;
  let done = false;
  let frame = 0;
  let timer = 0;
  let generation = 0;
  const skipper = new AbortController();

  const arm = (): void => {
    const gen = ++generation;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    frame = window.requestAnimationFrame(() => {
      if (gen === generation) step();
    });
    timer = window.setTimeout(() => {
      if (gen === generation) step();
    }, 200);
  };

  const step = (): void => {
    if (done) return;
    window.clearTimeout(timer);
    if (!root.classList.contains('is-intro')) {
      done = true;
      skipper.abort();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      lockup.style.willChange = '';
      lockup.style.transform = '';
      const ropeEl = lockup.querySelector<HTMLElement>('.hero-rope');
      if (ropeEl) ropeEl.style.willChange = '';
      if (header) {
        header.style.transition = 'none';
        header.style.transform = 'none';
        window.requestAnimationFrame(() => {
          header.style.transition = '';
          header.style.transform = '';
        });
      }
      return;
    }
    const elapsed = performance.now() - started;
    const nextScale = `scale(${scaleAt(elapsed).toFixed(4)})`;
    if (lockup.style.transform !== nextScale) lockup.style.transform = nextScale;
    if (header && elapsed >= HEADER_AT_MS) {
      const headerElapsed = elapsed - HEADER_AT_MS;
      const nextHeader = headerElapsed >= HEADER_MS
        ? 'none'
        : `translate3d(0, ${(-100 * (1 - quartOut(headerElapsed / HEADER_MS))).toFixed(3)}%, 0)`;
      if (header.style.transform !== nextHeader) header.style.transform = nextHeader;
    }
    if (elapsed >= END_MS) {
      done = true;
      skipper.abort();
      window.cancelAnimationFrame(frame);
      finishIntro(lockup, header);
      return;
    }
    arm();
  };

  const skip = (event: Event): void => {
    if (done) return;
    if (
      event instanceof KeyboardEvent &&
      (event.key === ' ' ||
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight' ||
        event.key === 'PageUp' ||
        event.key === 'PageDown' ||
        event.key === 'Home' ||
        event.key === 'End')
    ) {
      event.preventDefault();
    }
    done = true;
    skipper.abort();
    window.cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    finishIntro(lockup, header);
  };

  window.addEventListener('pointerdown', skip, { signal: skipper.signal });
  window.addEventListener('keydown', skip, { signal: skipper.signal });
  const mark = lockup.querySelector<HTMLImageElement>('.rope-img');
  void decodeRope(mark).then(() => {
    if (!root.classList.contains('is-intro') || done) return;
    started = performance.now();
    root.dataset.introStart = String(Math.round(started));
    step();
  });
}
