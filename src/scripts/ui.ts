const button = document.querySelector<HTMLButtonElement>('#menu-btn');
const menu = document.querySelector<HTMLElement>('#site-menu');
const header = document.querySelector<HTMLElement>('.site-header');

function hideMenu(): void {
  if (!menu || menu.hidden) return;
  menu.hidden = true;
}

function setMenu(open: boolean) {
  if (!button || !menu) return;
  button.setAttribute('aria-expanded', open ? 'true' : 'false');
  button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (open) {
    menu.hidden = false;
    header?.classList.remove('is-hidden');
    requestAnimationFrame(() => {
      document.body.classList.add('menu-open');
      menu.querySelector<HTMLElement>('a')?.focus();
      shuffleMenuLabels();
    });
    return;
  }
  restoreMenuLabels();
  document.body.classList.remove('menu-open');
  menu.addEventListener('transitionend', hideMenu, { once: true });
  window.setTimeout(hideMenu, 700);
  if (document.activeElement === menu || menu.contains(document.activeElement)) button.focus();
}

button?.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'true';
  setMenu(!open);
});

document.addEventListener('keydown', (event) => {
  if (!document.body.classList.contains('menu-open') || !menu || !button) return;
  if (event.key === 'Escape') {
    setMenu(false);
    button.focus();
    return;
  }
  if (event.key !== 'Tab') return;
  const items = [button, ...menu.querySelectorAll<HTMLElement>('a')];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

menu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const viewTimeline = CSS.supports('animation-timeline', 'view()');

const revealSelector = [
  '[data-reveal]',
  '.prose > h2',
  '.prose > h3',
  '.prose > p',
  '.prose > ul',
  '.prose > ol',
  '.prose > blockquote',
  '.prose > figure',
  '.prose .faq > h2',
  '.prose .faq > .faq-item',
  '.prose .related > h2',
  '.cover-frame',
].join(', ');

const nodes = document.querySelectorAll<HTMLElement>(revealSelector);
if (nodes.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      const batch = new Map<Element, number>();
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        if (!target.style.getPropertyValue('--d')) {
          const parent = target.parentElement ?? document.body;
          const step = batch.get(parent) ?? 0;
          target.style.setProperty('--d', String(Math.min(step, 5)));
          batch.set(parent, step + 1);
        }
        target.classList.add('is-in');
        observer.unobserve(target);
      }
    },
    { threshold: 0.14, rootMargin: '0px 0px -32px 0px' },
  );
  nodes.forEach((node) => observer.observe(node));
}

const pill = document.querySelector<HTMLElement>('.pill');
const thumb = pill?.querySelector<HTMLElement>('.pill-thumb');
const pillLinks = pill ? [...pill.querySelectorAll<HTMLAnchorElement>('a')] : [];
const wide = window.matchMedia('(min-width: 1080px)');
const currentPill = pill?.querySelector<HTMLElement>('a[aria-current="page"]') ?? null;

function placeThumb(link: HTMLElement) {
  if (!thumb) return;
  const width = link.offsetWidth;
  if (width < 1) return;
  thumb.style.transform = `translate3d(${link.offsetLeft}px,0,0) scaleX(${width / 100})`;
}

function lightPill(link: HTMLElement | null) {
  for (const item of pillLinks) item.classList.toggle('is-lit', item === link);
  if (link) placeThumb(link);
}

if (pill && thumb && pillLinks.length > 0 && !reduce) {
  const syncPill = () => {
    if (!wide.matches) {
      pill.classList.remove('is-live');
      return;
    }
    const lit = pill.querySelector<HTMLElement>('a.is-lit') ?? currentPill;
    if (!lit) return;
    lightPill(lit);
    pill.classList.add('is-live');
  };
  syncPill();
  wide.addEventListener('change', syncPill);
  window.addEventListener('resize', syncPill, { passive: true });
  pill.addEventListener('pointerover', (event) => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (!(link instanceof HTMLElement) || !pill.contains(link)) return;
    pill.classList.add('is-live');
    lightPill(link);
  });
  pill.addEventListener('pointerleave', () => {
    lightPill(currentPill);
    pill.classList.toggle('is-live', Boolean(currentPill) && wide.matches);
  });
  pill.addEventListener('focusin', (event) => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (!(link instanceof HTMLElement)) return;
    pill.classList.add('is-live');
    lightPill(link);
  });
  pill.addEventListener('focusout', () => {
    lightPill(currentPill);
    pill.classList.toggle('is-live', Boolean(currentPill) && wide.matches);
  });
}

function measureStacks() {
  if (!viewTimeline) return;
  document.querySelectorAll<HTMLElement>('.stack-card').forEach((card) => {
    const sentinel = card.previousElementSibling;
    if (!(sentinel instanceof HTMLElement) || !sentinel.classList.contains('stack-sentinel')) return;
    const height = Math.round(card.offsetHeight);
    sentinel.style.height = `${height}px`;
    sentinel.style.marginBottom = `-${height}px`;
  });
}

let stacksMeasured = false;
function measureStacksOnce() {
  if (stacksMeasured) return;
  stacksMeasured = true;
  measureStacks();
}
window.addEventListener('resize', measureStacksOnce, { passive: true });
window.addEventListener('scroll', measureStacksOnce, { passive: true, once: true });

const stackCards = [...document.querySelectorAll<HTMLElement>('.stack-card')];
const projectBand = document.querySelector<HTMLElement>('.band-work');
const heartSvg = document.querySelector<SVGElement>('.work-heart-svg');
const firstHead = document.querySelector<HTMLElement>('.band-work .stack-visual');
const motionQuery = window.matchMedia('(max-width: 768px)');
let ticking = false;

function pageTop(element: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return top;
}

function rangeProgress(scroll: number, start: number, end: number): number {
  const span = end - start;
  if (span <= 0) return 1;
  return Math.min(1, Math.max(0, (scroll - start) / span));
}

function syncProjectMotion() {
  if (reduce || !projectBand || !heartSvg || !firstHead) return;
  const scroll = window.scrollY;
  const viewport = window.innerHeight;
  const projectTop = pageTop(projectBand);
  const start = projectTop - projectBand.offsetHeight * 0.08 - viewport * 0.9;
  const end = pageTop(firstHead) + firstHead.offsetHeight - viewport * 0.9;
  const scale = 0.2 + 0.8 * rangeProgress(scroll, start, end);
  heartSvg.style.transform = `scale(${scale.toFixed(4)})`;

  const mobile = motionQuery.matches;
  for (const card of stackCards) {
    if (!projectBand.contains(card)) continue;
    const head = card.querySelector<HTMLElement>('.stack-visual');
    const body = card.querySelector<HTMLElement>('.stack-copy');
    if (head) {
      const top = pageTop(head);
      const height = head.offsetHeight;
      const progress = rangeProgress(scroll, top - height * 0.5 - viewport * 0.8, top - viewport * 0.8);
      const shift = (1 - progress) * 10;
      head.style.transform = `translate(${shift.toFixed(2)}%, ${shift.toFixed(2)}%)`;
    }
    if (body) {
      const top = pageTop(body);
      const height = body.offsetHeight;
      const lead = mobile ? 3 : 2.5;
      const amount = mobile ? 12 : 20;
      const edge = mobile ? 0.9 : 0.8;
      const progress = rangeProgress(scroll, top - height * lead - viewport * edge, top - viewport * edge);
      const shift = (1 - progress) * amount;
      body.style.transform = `translate(${shift.toFixed(2)}%, ${shift.toFixed(2)}%)`;
    }
  }
}

function syncHeader() {
  if (!header || reduce) return;
  header.classList.remove('is-hidden', 'is-scrolled');
  const dark = document.querySelector('.band-work');
  if (!(dark instanceof HTMLElement)) return;
  const box = dark.getBoundingClientRect();
  header.classList.toggle('is-on-dark', box.top < 36 && box.bottom > 100);
}

function syncCover() {
  if (reduce || viewTimeline || stackCards.length < 2) return;
  for (let index = 0; index < stackCards.length; index += 1) {
    const card = stackCards[index];
    const next = stackCards[index + 1];
    if (!card || !next || card.parentElement !== next.parentElement) {
      card?.classList.remove('is-covered');
      continue;
    }
    card.classList.toggle('is-covered', next.getBoundingClientRect().top < 210);
  }
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function segment(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / (end - start));
}

function quadInOut(amount: number): number {
  const doubled = amount * 2;
  if (doubled < 1) return 0.5 * doubled * doubled;
  const shifted = doubled - 1;
  return -0.5 * (shifted * (shifted - 2) - 1);
}

const glyph = '<i class="crane-glyph" aria-hidden="true"></i>';
let shuffleSerial = 0;

function escapeChar(char: string): string {
  if (char === '&') return '&amp;';
  if (char === '<') return '&lt;';
  if (char === '>') return '&gt;';
  return char;
}

function shuffleText(element: HTMLElement, duration: number, delayResolve: number): void {
  const source = element.dataset.shuffleSource ?? element.textContent ?? '';
  element.dataset.shuffleSource = source;
  const serial = ++shuffleSerial;
  element.dataset.shuffleSerial = String(serial);
  const chars = [...source];
  const started = performance.now();
  const frameGap = 1000 / 16;
  let last = 0;
  const step = (now: number): void => {
    if (element.dataset.shuffleSerial !== String(serial)) return;
    if (now - last < frameGap && now - started < duration * 1000) {
      requestAnimationFrame(step);
      return;
    }
    last = now;
    const elapsed = (now - started) / 1000;
    if (elapsed >= duration) {
      element.textContent = source;
      return;
    }
    const resolved = quadInOut(clamp01((elapsed / duration - delayResolve) / Math.max(0.001, 1 - delayResolve)));
    const keep = Math.round(resolved * chars.length);
    let html = '';
    chars.forEach((char, index) => {
      if (char === ' ') html += ' ';
      else if (index >= keep) html += glyph;
      else html += escapeChar(char);
    });
    element.innerHTML = html;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function restoreMenuLabels(): void {
  document.querySelectorAll<HTMLElement>('[data-menu-shuffle]').forEach((label) => {
    label.dataset.shuffleSerial = '';
    if (label.dataset.shuffleSource) label.textContent = label.dataset.shuffleSource;
  });
}

function shuffleMenuLabels(): void {
  if (reduce || window.matchMedia('(max-width: 768px)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-menu-shuffle]').forEach((label) => {
    shuffleText(label, 1.2, 0.2);
  });
}

const heroCopy = document.querySelector<HTMLElement>('[data-hero-copy]');
const copyBirds = heroCopy ? [...heroCopy.querySelectorAll<HTMLElement>('.hero-copy-bird')] : [];
const copyTexts = heroCopy ? [...heroCopy.querySelectorAll<HTMLElement>('.hero-copy-text')] : [];
const missionLead = document.querySelector<HTMLElement>('.lead-xl');
const captionQuery = window.matchMedia('(max-width: 768px)');
let copyDocTop = 0;
let leadDocTop = 0;
let captionDirty = true;

function measureCaption(): void {
  if (!heroCopy || !missionLead) return;
  heroCopy.classList.remove('is-pinned');
  heroCopy.style.top = '';
  copyDocTop = pageTop(heroCopy);
  leadDocTop = pageTop(missionLead);
  captionDirty = false;
}

function syncCaption(): void {
  if (reduce || !heroCopy || !missionLead || copyBirds.length < 2 || copyTexts.length < 2) return;
  if (captionDirty) measureCaption();
  const viewport = window.innerHeight;
  const mobile = captionQuery.matches;
  const start = copyDocTop - viewport * 0.5;
  const end = leadDocTop - viewport * (mobile ? 0.5 : 0.43);
  const progress = rangeProgress(window.scrollY, start, end);
  const bird1 = copyBirds[0];
  const bird2 = copyBirds[1];
  const text1 = copyTexts[0];
  const text2 = copyTexts[1];
  if (!bird1 || !bird2 || !text1 || !text2) return;
  const block1 = text1.parentElement;
  const block2 = text2.parentElement;
  if (!(block1 instanceof HTMLElement) || !(block2 instanceof HTMLElement)) return;

  if (progress <= 0) {
    heroCopy.classList.remove('is-pinned');
    heroCopy.style.top = '';
    heroCopy.style.transform = '';
    bird1.style.opacity = '';
    bird1.style.transform = '';
    bird2.style.opacity = '';
    bird2.style.transform = '';
    text1.style.clipPath = '';
    text2.style.clipPath = '';
    return;
  }

  heroCopy.classList.add('is-pinned');
  const extra = progress >= 1 ? window.scrollY - end : 0;
  const pinTop = viewport * 0.5;
  heroCopy.style.top = `${(pinTop - extra).toFixed(1)}px`;
  const baseX = 0;
  const endX = mobile ? 0 : -480;
  const endScale = mobile ? 1.25 : 2.5;
  const x = baseX + (endX - baseX) * progress;
  const scale = 1 + (endScale - 1) * progress;
  heroCopy.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`;

  const fly1 = segment(progress, 0, 0.42);
  const fade1 = segment(progress, 0.34, 0.48);
  const show2 = segment(progress, 0.4, 0.55);
  const fly2 = segment(progress, 0.46, 0.86);
  const extra2 = segment(progress, 0.86, 1);
  const birdWidth = bird1.offsetWidth || 50;
  const along = (amount: number, travel: number): number => 50 + (amount * travel * birdWidth) / 100;
  const travel1 = block1.offsetWidth + 70;
  const travel2 = block2.offsetWidth + 260;
  const missionWidth = missionLead.offsetWidth || 884;
  const bonus = ((missionWidth / 2.5) * birdWidth * extra2) / 100;
  bird1.style.opacity = String(1 - fade1);
  bird1.style.transform = `translateX(${along(fly1, travel1).toFixed(1)}px) scale(${(1 - fade1).toFixed(3)})`;
  text1.style.clipPath = `inset(0 ${(73 * (1 - fly1)).toFixed(2)}% 0 0)`;
  bird2.style.opacity = String(show2);
  bird2.style.transform = `translateX(${(along(fly2, travel2) + bonus).toFixed(1)}px) scale(${show2.toFixed(3)})`;
  text2.style.clipPath = `inset(0 ${(100 * (1 - fly2)).toFixed(2)}% 0 0)`;
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    syncHeader();
    syncCover();
    syncProjectMotion();
    syncCaption();
  });
}

document.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', () => {
  captionDirty = true;
}, { passive: true });
syncHeader();
syncCover();
syncProjectMotion();
syncCaption();

if (!reduce) {
  const shuffleNodes = document.querySelectorAll<HTMLElement>('[data-text-shuffle]');
  if (shuffleNodes.length > 0) {
    const shuffleObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue;
        shuffleObserver.unobserve(entry.target);
        shuffleText(entry.target, 1.2, 0);
      }
    });
    shuffleNodes.forEach((node) => shuffleObserver.observe(node));
  }
}

document.addEventListener('focusin', () => {
  if (header?.contains(document.activeElement)) header.classList.remove('is-hidden');
});

const ticker = document.querySelector<HTMLElement>('.ticker');
const tickerButton = document.querySelector<HTMLButtonElement>('.ticker-btn');
tickerButton?.addEventListener('click', () => {
  if (!ticker || !tickerButton) return;
  const paused = tickerButton.getAttribute('aria-pressed') === 'true';
  tickerButton.setAttribute('aria-pressed', paused ? 'false' : 'true');
  tickerButton.textContent = paused ? 'Pausar' : 'Retomar';
  ticker.classList.toggle('is-paused', !paused);
});

const coverTemplate = document.querySelector<HTMLTemplateElement>('#stack-covers');
if (coverTemplate) {
  const mountCover = (slot: HTMLElement) => {
    const id = slot.dataset.coverSlot;
    if (!id || slot.querySelector('picture')) return;
    const source = coverTemplate.content.querySelector<HTMLElement>(`[data-cover="${CSS.escape(id)}"]`);
    const picture = source?.querySelector('picture');
    if (!picture) return;
    const image = picture.querySelector('img');
    if (image) image.loading = 'eager';
    slot.append(picture);
  };
  const slots = document.querySelectorAll<HTMLElement>('[data-cover-slot]');
  const coverObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        mountCover(entry.target as HTMLElement);
        coverObserver.unobserve(entry.target);
      }
    },
    { rootMargin: '240px' },
  );
  slots.forEach((slot) => coverObserver.observe(slot));
}

let searchBoot: Promise<void> | null = null;

function bootSearch(): Promise<void> {
  // Loaded on open so Pagefind stays out of the first paint. A static import would ship it on every page.
  searchBoot ??= import('./search-ui').then((mod) => {
    mod.start();
  });
  return searchBoot;
}

function openSearch(): void {
  setMenu(false);
  void bootSearch().then(() => {
    window.dispatchEvent(new Event('search:open'));
  });
}

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT')
  );
}

document.querySelector('[data-search-open]')?.addEventListener('click', () => {
  openSearch();
});

document.addEventListener('keydown', (event) => {
  const overlayOpen = document.body.classList.contains('search-open');
  const command = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
  if (event.key === 'Escape' && overlayOpen) {
    window.dispatchEvent(new Event('search:close'));
    return;
  }
  if (command) {
    event.preventDefault();
    if (overlayOpen) {
      window.dispatchEvent(new Event('search:close'));
      return;
    }
    openSearch();
    return;
  }
  if (event.key === '/' && !overlayOpen && !isTypingTarget(event.target) && !event.altKey) {
    event.preventDefault();
    openSearch();
  }
});

if (document.querySelector('[data-search="page"]')) {
  void bootSearch();
}

const form = document.querySelector<HTMLFormElement>('#contato-form');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const nome = String(data.get('nome') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const mensagem = String(data.get('mensagem') ?? '').trim();
  const subject = encodeURIComponent(`Contato pelo Shimenawa — ${nome}`);
  const body = encodeURIComponent(`${mensagem}\n\n— ${nome}\n${email}`);
  window.location.href = `mailto:contato@shimenawa.com?subject=${subject}&body=${body}`;
  const status = document.querySelector('#form-status');
  if (status) status.textContent = 'Seu aplicativo de e-mail deve abrir com a mensagem pronta.';
});
