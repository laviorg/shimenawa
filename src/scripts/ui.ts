const button = document.querySelector<HTMLButtonElement>('#menu-btn');
const menu = document.querySelector<HTMLElement>('#site-menu');
const header = document.querySelector<HTMLElement>('.site-header');

function hideMenu(): void {
  if (!menu || menu.hidden || button?.getAttribute('aria-expanded') === 'true') return;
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
      if (button.getAttribute('aria-expanded') !== 'true') return;
      document.body.classList.add('menu-open');
      menu.querySelector<HTMLElement>('a')?.focus();
    });
    return;
  }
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
  const firstLink = items[1];
  if (!event.shiftKey && document.activeElement === button && firstLink) {
    event.preventDefault();
    firstLink.focus();
  } else if (event.shiftKey && document.activeElement === firstLink) {
    event.preventDefault();
    button.focus();
  } else if (event.shiftKey && document.activeElement === first) {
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
const pillLinks = pill ? [...pill.querySelectorAll<HTMLAnchorElement>(':scope > a')] : [];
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
    if (!(link instanceof HTMLElement) || link.parentElement !== pill) return;
    pill.classList.add('is-live');
    lightPill(link);
  });
  pill.addEventListener('pointerleave', () => {
    lightPill(currentPill);
    pill.classList.toggle('is-live', Boolean(currentPill) && wide.matches);
  });
  pill.addEventListener('focusin', (event) => {
    const link = (event.target as Element | null)?.closest?.('a');
    if (!(link instanceof HTMLElement) || link.parentElement !== pill) return;
    pill.classList.add('is-live');
    lightPill(link);
  });
  pill.addEventListener('focusout', () => {
    lightPill(currentPill);
    pill.classList.toggle('is-live', Boolean(currentPill) && wide.matches);
  });
}

const explorarBtn = document.querySelector<HTMLButtonElement>('#explorar-btn');
const explorarMenu = document.querySelector<HTMLElement>('#explorar-menu');

function setExplorar(open: boolean) {
  if (!explorarBtn || !explorarMenu) return;
  explorarBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  explorarMenu.hidden = !open;
}

explorarBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = explorarBtn.getAttribute('aria-expanded') === 'true';
  setExplorar(!open);
});

explorarMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setExplorar(false));
});

document.addEventListener('click', (event) => {
  if (!explorarMenu || explorarMenu.hidden) return;
  const target = event.target;
  if (!(target instanceof Node)) return;
  if (explorarBtn?.contains(target) || explorarMenu.contains(target)) return;
  setExplorar(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !explorarMenu || explorarMenu.hidden) return;
  setExplorar(false);
  explorarBtn?.focus();
});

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
      head.style.transform = `translateY(${shift.toFixed(2)}%)`;
    }
    if (body) {
      const top = pageTop(body);
      const height = body.offsetHeight;
      const lead = mobile ? 3 : 2.5;
      const amount = mobile ? 12 : 20;
      const edge = mobile ? 0.9 : 0.8;
      const progress = rangeProgress(scroll, top - height * lead - viewport * edge, top - viewport * edge);
      const shift = (1 - progress) * amount;
      body.style.transform = `translateY(${shift.toFixed(2)}%)`;
    }
  }
}

let lastScrollY = window.scrollY;

function syncHeader() {
  if (!header) return;
  const y = window.scrollY;
  const delta = y - lastScrollY;
  const menuOpen = document.body.classList.contains('menu-open');
  if (menuOpen || y <= 4) {
    header.classList.remove('is-hidden');
    if (y <= 4) header.classList.remove('is-scrolled');
  } else {
    header.classList.add('is-scrolled');
    if (delta > 6) header.classList.add('is-hidden');
    else if (delta < -6) header.classList.remove('is-hidden');
  }
  lastScrollY = y;
  const dark = document.querySelector('.band-work');
  if (dark instanceof HTMLElement) {
    const box = dark.getBoundingClientRect();
    const overDark = box.top < 36 && box.bottom > 100;
    header.classList.toggle('is-on-dark', overDark && !header.classList.contains('is-scrolled'));
  }
  keepCaptionClear();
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

const heroCopy = document.querySelector<HTMLElement>('[data-hero-copy]');
const missionEl =
  document.querySelector<HTMLElement>('[data-hero-mission]') ??
  document.querySelector<HTMLElement>('#portal') ??
  document.querySelector<HTMLElement>('.sheet-lead');
const copyBirds = heroCopy ? [...heroCopy.querySelectorAll<HTMLElement>('.hero-copy-bird')] : [];
const copyTexts = heroCopy ? [...heroCopy.querySelectorAll<HTMLElement>('.hero-copy-text')] : [];
let captionArmed = false;
let captionDone = false;

function markCaptionWords(text: HTMLElement): HTMLElement[] {
  const source = text.textContent ?? '';
  const parts = source.split(/(\s+)/).filter((part) => part.length > 0);
  const words: HTMLElement[] = [];
  text.replaceChildren();
  for (const part of parts) {
    if (/^\s+$/.test(part)) {
      text.append(part);
      continue;
    }
    const span = document.createElement('span');
    span.className = 'hero-copy-word';
    span.textContent = part;
    text.append(span);
    words.push(span);
  }
  return words;
}

const lineWords = copyTexts.map((text) => (!reduce && text ? markCaptionWords(text) : []));

function wordRight(text: HTMLElement, word: HTMLElement): number {
  const textBox = text.getBoundingClientRect();
  const wordBox = word.getBoundingClientRect();
  return wordBox.right - textBox.left;
}

function flyLine(text: HTMLElement, words: HTMLElement[], amount: number): { clip: string; x: number } {
  const count = words.length;
  const scaled = amount >= 1 ? count : Math.max(0, amount) * count;
  const shown = amount <= 0 ? 0 : Math.min(count, Math.ceil(scaled - 1e-9));
  const edge = (index: number): number => {
    if (index <= 0) return 0;
    const word = words[index - 1];
    return word ? wordRight(text, word) : 0;
  };
  const revealEdge = edge(shown);
  const textWidth = text.getBoundingClientRect().width || 1;
  const reveal = revealEdge <= 0 ? 0 : Math.min(textWidth, revealEdge + 0.5);
  const hidden = Math.max(0, textWidth - reveal);
  const craneX = revealEdge + 6;
  return { clip: `inset(0 ${((hidden / textWidth) * 100).toFixed(2)}% 0 0)`, x: craneX };
}

function paintLine(text: HTMLElement, bird: HTMLElement, placed: { clip: string; x: number }, opacity: number): void {
  text.style.clipPath = placed.clip;
  bird.style.opacity = String(opacity);
  bird.style.transform = `translateX(${placed.x.toFixed(1)}px)`;
}

function keepCaptionClear(): void {
  if (!heroCopy || !header) return;
  const caption = heroCopy.getBoundingClientRect();
  const bar = header.getBoundingClientRect();
  const band = header.offsetHeight;
  const headerComing = !header.classList.contains('is-hidden');
  const headerOnScreen = bar.bottom > 1;
  const inBand = caption.top < band - 1 && caption.bottom > 1;
  const hitsBar = caption.top < bar.bottom - 1 && caption.bottom > bar.top + 1;
  heroCopy.classList.toggle('is-clear', (headerComing || headerOnScreen) && (inBand || hitsBar));
}

header?.addEventListener('transitionend', keepCaptionClear);

function applyCaption(progress: number): void {
  const bird1 = copyBirds[0];
  const bird2 = copyBirds[1];
  const text1 = copyTexts[0];
  const text2 = copyTexts[1];
  const words1 = lineWords[0] ?? [];
  const words2 = lineWords[1] ?? [];
  if (!bird1 || !bird2 || !text1 || !text2 || words1.length === 0 || words2.length === 0) return;
  const hidden = 'inset(0 100% 0 0)';
  const full = 'inset(0 0% 0 0)';
  const line1 = Math.min(1, progress / 0.4);
  const line2 = progress < 0.48 ? 0 : Math.min(1, (progress - 0.48) / 0.52);

  if (line1 < 1) {
    paintLine(text1, bird1, flyLine(text1, words1, line1), 1);
  } else {
    text1.style.clipPath = full;
    bird1.style.opacity = '0';
  }

  if (progress < 0.48) {
    text2.style.clipPath = hidden;
    bird2.style.opacity = '0';
    bird2.style.transform = 'translateX(0px)';
    return;
  }

  bird1.style.opacity = '0';
  paintLine(text2, bird2, flyLine(text2, words2, line2), 1);
}

// Caption under the rope: crane-reveal still for two lines, but progress is
// scroll-linked from under-rope into the mission (#portal / .sheet-lead).
function captionScrollProgress(): number {
  if (!heroCopy || !missionEl) return 0;
  const scroll = window.scrollY;
  const start = 0;
  const end = Math.max(48, pageTop(missionEl) - window.innerHeight * 0.42);
  return rangeProgress(scroll, start, end);
}

function settleCaption(progress: number): void {
  if (!heroCopy || !missionEl) return;
  const scale = 1 + progress * 0.48;
  const copyTop = pageTop(heroCopy);
  const missionTop = pageTop(missionEl);
  // Partial travel toward the mission resting place as scroll progresses.
  const travel = Math.max(0, missionTop - copyTop - 24) * progress * 0.28;
  heroCopy.style.transformOrigin = 'left bottom';
  heroCopy.style.transform = `translate3d(0, ${travel.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
}

function syncCaption(): void {
  if (!captionArmed || !heroCopy) return;
  const progress = captionScrollProgress();
  applyCaption(progress);
  settleCaption(progress);
  captionDone = progress >= 1;
  keepCaptionClear();
}

function startCaption(): void {
  if (reduce || !heroCopy || copyTexts.length < 2) return;
  captionArmed = true;
  captionDone = false;
  syncCaption();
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
  syncCaption();
  keepCaptionClear();
}, { passive: true });
function beginCaption(): void {
  const root = document.documentElement;
  if (root.classList.contains('is-intro')) {
    root.addEventListener('intro:done', () => startCaption(), { once: true });
    return;
  }
  startCaption();
}

syncHeader();
syncCover();
syncProjectMotion();
beginCaption();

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
