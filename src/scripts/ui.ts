const button = document.querySelector<HTMLButtonElement>('#menu-btn');
const menu = document.querySelector<HTMLElement>('#site-menu');

function setMenu(open: boolean) {
  if (!button || !menu) return;
  button.setAttribute('aria-expanded', open ? 'true' : 'false');
  button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  if (open) {
    menu.querySelector<HTMLElement>('a')?.focus();
  } else if (document.activeElement === menu || menu.contains(document.activeElement)) {
    button.focus();
  }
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
const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (reduce) {
  nodes.forEach((node) => node.classList.add('is-in'));
} else if (nodes.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.18 },
  );
  nodes.forEach((node) => observer.observe(node));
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
