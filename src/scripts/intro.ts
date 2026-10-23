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

function finishIntro(lockup: HTMLElement, header: HTMLElement | null): void {
  lockup.style.transform = '';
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

  const started = performance.now();
  root.dataset.introStart = String(Math.round(started));
  let revealed = false;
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
      lockup.style.transform = '';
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
    lockup.style.transform = `scale(${scaleAt(elapsed).toFixed(4)})`;
    if (header) {
      const headerElapsed = elapsed - HEADER_AT_MS;
      if (headerElapsed < 0) {
        header.style.transform = 'translate3d(0, -100%, 0)';
      } else if (headerElapsed >= HEADER_MS) {
        header.style.transform = 'none';
      } else {
        const y = -100 * (1 - quartOut(headerElapsed / HEADER_MS));
        header.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
      }
    }
    if (!revealed && elapsed >= HEADER_AT_MS) {
      revealed = true;
      root.classList.add('is-intro-reveal');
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
  step();
}
