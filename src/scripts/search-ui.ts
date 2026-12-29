interface PagefindResultData {
  url: string;
  excerpt: string;
  meta?: Record<string, string | string[] | undefined>;
}

interface PagefindSearch {
  results: Array<{ data: () => Promise<PagefindResultData> }>;
}

interface PagefindModule {
  options?: (opts: { bundlePath?: string; excerptLength?: number }) => Promise<void>;
  search: (query: string) => Promise<PagefindSearch>;
}

type SearchMode = 'overlay' | 'page';

const RESULT_LIMIT = 8;

let booted = false;
let pagefindPromise: Promise<PagefindModule | null> | null = null;
let restoreFocus: HTMLElement | null = null;

function metaValue(meta: PagefindResultData['meta'], key: string): string {
  const value = meta?.[key];
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default: {
        return char;
      }
    }
  });
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlight(value: string, query: string): string {
  const safe = escapeHtml(value);
  const words = query
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 1)
    .map(escapeRegExp);
  if (words.length === 0) return safe;
  return safe.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
}

function safeExcerpt(excerpt: string): string {
  return excerpt.replace(/<(?!\/?mark\b)[^>]*>/gi, '');
}

function cleanUrl(url: string): string {
  const path = url.startsWith('/') ? url : `/${url}`;
  return path.replace(/\.html$/, '');
}

function loadPagefind(): Promise<PagefindModule | null> {
  pagefindPromise ??= (async () => {
    try {
      const specifier = '/pagefind/pagefind.js';
      const mod = (await import(/* @vite-ignore */ specifier)) as PagefindModule;
      await mod.options?.({ bundlePath: '/pagefind/', excerptLength: 22 });
      return mod;
    } catch {
      pagefindPromise = null;
      return null;
    }
  })();
  return pagefindPromise;
}

function roots(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-search]')];
}

function modeOf(root: HTMLElement): SearchMode {
  return root.dataset.search === 'page' ? 'page' : 'overlay';
}

function setStatus(root: HTMLElement, text: string): void {
  const status = root.querySelector('.search-status');
  if (status) status.textContent = text;
}

function countLabel(total: number): string {
  if (total === 1) return '1 matéria';
  return `${total} matérias`;
}

interface Matches {
  query: string;
  ticket: number;
  hits: PagefindSearch['results'];
  shown: number;
}
const matches = new WeakMap<HTMLElement, Matches>();

async function runSearch(root: HTMLElement, query: string): Promise<void> {
  const ticket = Number(root.dataset.ticket ?? '0') + 1;
  root.dataset.ticket = String(ticket);
  const list = root.querySelector('.search-results');
  const more = root.querySelector<HTMLButtonElement>('[data-search-more]');
  if (!list || !more) return;
  matches.delete(root);
  more.hidden = true;
  more.disabled = false;
  list.replaceChildren();
  const trimmed = query.trim();
  if (modeOf(root) === 'page') {
    const url = new URL(window.location.href);
    if (trimmed) url.searchParams.set('q', trimmed);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  if (trimmed.length === 0) {
    list.replaceChildren();
    setStatus(root, '');
    return;
  }
  if (trimmed.length < 2) {
    list.replaceChildren();
    setStatus(root, 'Digite pelo menos duas letras.');
    return;
  }
  setStatus(root, 'Buscando…');
  try {
    const pagefind = await loadPagefind();
    if (!pagefind) throw new Error('Índice indisponível');
    if (root.dataset.ticket !== String(ticket)) return;
    const response = await pagefind.search(trimmed);
    if (root.dataset.ticket !== String(ticket)) return;
    if (!response.results.length) {
      setStatus(root, `Nenhuma matéria para “${trimmed}”. Tente outro termo.`);
      return;
    }
    const result: Matches = { query: trimmed, ticket, hits: response.results, shown: 0 };
    matches.set(root, result);
    await appendResults(root, result);
  } catch {
    if (root.dataset.ticket === String(ticket)) {
      setStatus(root, 'Não foi possível carregar a busca. Tente novamente ou explore as categorias.');
    }
  }
}

async function appendResults(root: HTMLElement, found: Matches): Promise<void> {
  const list = root.querySelector('.search-results');
  const more = root.querySelector<HTMLButtonElement>('[data-search-more]');
  if (!list || !more || more.disabled || found.shown >= found.hits.length) return;
  more.disabled = true;
  const start = found.shown;
  let rows: PagefindResultData[];
  try {
    rows = await Promise.all(found.hits.slice(start, start + RESULT_LIMIT).map((hit) => hit.data()));
  } catch {
    if (matches.get(root) === found) {
      more.hidden = false;
      more.disabled = false;
      setStatus(root, 'Não foi possível carregar as matérias. Toque em “Mostrar mais matérias” para tentar novamente.');
    }
    return;
  }
  if (root.dataset.ticket !== String(found.ticket)) return;
  const trimmed = found.query;
  const fragment = document.createDocumentFragment();
  for (const row of rows) {
    const title = metaValue(row.meta, 'title') || 'Matéria';
    const category = metaValue(row.meta, 'category');
    const image = metaValue(row.meta, 'image');
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'search-hit';
    link.href = cleanUrl(row.url);
    const thumb = document.createElement(image ? 'img' : 'span');
    thumb.className = 'search-thumb';
    if (thumb instanceof HTMLImageElement) {
      thumb.src = image;
      thumb.alt = '';
      thumb.width = 240;
      thumb.height = 134;
      thumb.decoding = 'async';
      thumb.loading = 'lazy';
    }
    const copy = document.createElement('span');
    copy.className = 'search-copy';
    if (category) {
      const cat = document.createElement('span');
      cat.className = 'search-cat';
      cat.innerHTML = highlight(category, trimmed);
      copy.append(cat);
    }
    const heading = document.createElement('span');
    heading.className = 'search-title';
    heading.innerHTML = highlight(title, trimmed);
    const excerpt = document.createElement('span');
    excerpt.className = 'search-excerpt';
    excerpt.innerHTML = safeExcerpt(row.excerpt);
    copy.append(heading, excerpt);
    link.append(thumb, copy);
    item.append(link);
    fragment.append(item);
  }
  const firstNew = fragment.querySelector<HTMLAnchorElement>('a');
  list.append(fragment);
  found.shown += rows.length;
  more.disabled = false;
  const total = found.hits.length;
  more.hidden = found.shown >= total;
  setStatus(root, more.hidden ? countLabel(total) : `${found.shown} de ${countLabel(total)}`);
  if (start > 0) firstNew?.focus();
}

function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('input, button, a[href]')].filter(
    (el) => !el.hidden && !el.hasAttribute('disabled'),
  );
}

function inertPage(locked: boolean): void {
  document.querySelectorAll<HTMLElement>('header, main, footer, .menu, .skip').forEach((el) => {
    if (locked) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
}

function openOverlay(): void {
  const root = document.querySelector<HTMLElement>('[data-search="overlay"]');
  if (!root || !root.hidden) return;
  restoreFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  root.hidden = false;
  document.body.classList.add('search-open');
  inertPage(true);
  document.querySelector<HTMLButtonElement>('[data-search-open]')?.setAttribute('aria-expanded', 'true');
  const input = root.querySelector<HTMLInputElement>('.search-input');
  input?.focus();
  void loadPagefind();
}

function closeOverlay(): void {
  const root = document.querySelector<HTMLElement>('[data-search="overlay"]');
  if (!root || root.hidden) return;
  root.hidden = true;
  document.body.classList.remove('search-open');
  inertPage(false);
  document.querySelector<HTMLButtonElement>('[data-search-open]')?.setAttribute('aria-expanded', 'false');
  restoreFocus?.focus();
  restoreFocus = null;
}

function onOverlayKeydown(event: KeyboardEvent): void {
  const root = document.querySelector<HTMLElement>('[data-search="overlay"]');
  if (!root || root.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeOverlay();
    return;
  }
  const items = focusables(root);
  const links = [...root.querySelectorAll<HTMLAnchorElement>('.search-hit')];
  const input = root.querySelector<HTMLInputElement>('.search-input');
  const current = document.activeElement;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (links.length === 0 || !input) return;
    const index = links.indexOf(current as HTMLAnchorElement);
    if (event.key === 'ArrowDown') {
      const next = index < 0 ? links[0] : links[Math.min(index + 1, links.length - 1)];
      event.preventDefault();
      next?.focus();
      return;
    }
    event.preventDefault();
    if (index <= 0) input.focus();
    else links[index - 1]?.focus();
    return;
  }
  if (event.key !== 'Tab' || items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && current === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
}

function wire(root: HTMLElement): void {
  const input = root.querySelector<HTMLInputElement>('.search-input');
  const form = root.querySelector('form');
  if (!input) return;
  root.querySelector('[data-search-more]')?.addEventListener('click', () => {
    const found = matches.get(root);
    if (found && found.query === input.value.trim()) void appendResults(root, found);
  });
  let timer = 0;
  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      void runSearch(root, input.value);
    }, 90);
  });
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    window.clearTimeout(timer);
    void runSearch(root, input.value);
  });
  root.querySelector('[data-search-close]')?.addEventListener('click', () => {
    closeOverlay();
  });
  if (modeOf(root) === 'overlay') {
    root.addEventListener('click', (event) => {
      if (event.target === root) closeOverlay();
    });
  } else {
    const initial = new URLSearchParams(window.location.search).get('q') ?? '';
    if (initial) {
      input.value = initial;
      void runSearch(root, initial);
    }
  }
}

export function start(): void {
  if (booted) return;
  booted = true;
  roots().forEach(wire);
  document.addEventListener('keydown', onOverlayKeydown);
  window.addEventListener('search:open', () => {
    openOverlay();
  });
  window.addEventListener('search:close', () => {
    closeOverlay();
  });
}
