const body = document.body;

const lockScroll = (locked) => body.style.overflow = locked ? 'hidden' : '';

function trapFocus(container) {
  const selectors = 'a,button,input,[tabindex]:not([tabindex="-1"])';
  const nodes = [...container.querySelectorAll(selectors)].filter(n => !n.disabled);
  if (!nodes.length) return () => {};
  const first = nodes[0], last = nodes[nodes.length - 1];
  const handler = (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      return;
    }
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  };
  container.addEventListener('keydown', handler);
  first.focus();
  return () => container.removeEventListener('keydown', handler);
}

let releaseTrap = () => {};
const drawer = document.querySelector('.mobile-drawer');
const burger = document.querySelector('.burger');
const drawerClose = document.querySelector('.drawer-close');

function closeAllOverlays() {
  drawer?.classList.remove('open');
  drawer?.setAttribute('aria-hidden', 'true');
  burger?.setAttribute('aria-expanded', 'false');
  document.querySelectorAll('.lang-dropdown').forEach(d => d.classList.remove('open'));
  modal?.classList.remove('open');
  modal?.setAttribute('aria-hidden', 'true');
  releaseTrap();
  lockScroll(false);
}

burger?.addEventListener('click', () => {
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  burger.setAttribute('aria-expanded', 'true');
  lockScroll(true);
  releaseTrap = trapFocus(drawer);
});
drawerClose?.addEventListener('click', closeAllOverlays);
document.addEventListener('click', (e) => {
  if (drawer?.classList.contains('open') && !drawer.contains(e.target) && !burger.contains(e.target)) closeAllOverlays();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllOverlays(); });

document.querySelectorAll('.lang-pill').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const dd = btn.closest('.lang-dropdown');
    dd.classList.toggle('open');
    btn.setAttribute('aria-expanded', dd.classList.contains('open'));
  });
});

const range = document.querySelector('.months-range');
const monthsOut = document.querySelector('.months-out');
const amts = [...document.querySelectorAll('.amt')];
const outputs = {
  low: document.querySelector('.val-low'),
  base: document.querySelector('.val-base'),
  high: document.querySelector('.val-high')
};
let amount = 50000;

const fmt = (v) => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
function updateCalc() {
  if (!range) return;
  const months = Number(range.value);
  monthsOut.textContent = months;
  const low = amount * Math.pow(1 + 0.08, months/12);
  const base = amount * Math.pow(1 + 0.14, months/12);
  const high = amount * Math.pow(1 + 0.22, months/12);
  outputs.low.textContent = fmt(low);
  outputs.base.textContent = fmt(base);
  outputs.high.textContent = fmt(high);
}
amts.forEach(btn => btn.addEventListener('click', () => {
  amts.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  amount = Number(btn.dataset.amount);
  updateCalc();
}));
range?.addEventListener('input', updateCalc);
updateCalc();

document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.faq-item').forEach(item => {
      const open = item.contains(btn) && !item.classList.contains('open');
      item.classList.toggle('open', open);
      item.querySelector('.faq-q').setAttribute('aria-expanded', open);
    });
  });
});

const modal = document.querySelector('.modal');
const openPrivacy = document.querySelector('.open-privacy');
openPrivacy?.addEventListener('click', () => {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  lockScroll(true);
  releaseTrap = trapFocus(modal.querySelector('.modal-panel'));
});
document.querySelector('.modal-x')?.addEventListener('click', closeAllOverlays);
document.querySelector('.modal-close')?.addEventListener('click', closeAllOverlays);
modal?.addEventListener('click', e => { if (e.target === modal) closeAllOverlays(); });

const io = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
},{ threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
