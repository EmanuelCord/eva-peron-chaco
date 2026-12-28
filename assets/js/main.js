'use strict';

// ── Preloader ──
window.addEventListener('load', () => document.getElementById('preloader').classList.add('hide'));

// Navbar y botón "volver arriba"
const nav = document.getElementById('nav'), toTop = document.getElementById('toTop');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 80);
  toTop.classList.toggle('show', scrollY > 400);
}, { passive: true });

// Menú móvil
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => {
  if (e.target.tagName !== 'A') return;
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
});

// Hero slider (fundido automático cada 5 s)
const slides = [...document.querySelectorAll('.slide')], dots = document.getElementById('dots');
let cur = 0, timer;
slides.forEach((_, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', 'Ir a la diapositiva ' + (i + 1));
  b.onclick = () => { go(i); restart(); };
  dots.appendChild(b);
});
function go(i) {
  slides[cur].classList.remove('active'); dots.children[cur].classList.remove('on');
  cur = i; slides[cur].classList.add('active'); dots.children[cur].classList.add('on');
}
function restart() { clearInterval(timer); timer = setInterval(() => go((cur + 1) % slides.length), 5000); }
go(0); restart();

// Aparición al scroll, contadores y barras de progreso
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target; io.unobserve(el);
  if (el.classList.contains('reveal')) el.classList.add('in');
  if (el.classList.contains('bar')) el.classList.add('go');
  if (el.classList.contains('counter')) {
    const end = +el.dataset.n, t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 2000, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick); else el.textContent = end + '+';
    })(t0);
  }
}), { threshold: .4 });
document.querySelectorAll('.reveal,.bar,.counter').forEach(el => io.observe(el));

// ── Formularios ──
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-()]{8,20}$/;

const joinForm = document.getElementById('join-form');
if (joinForm) {
  joinForm.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const msg = document.getElementById('join-msg');
    const nombre = f.nombre.value.trim();
    const contacto = f.contacto.value.trim();

    if (nombre.length < 2 || nombre.length > 80) {
      msg.textContent = 'Ingresá tu nombre y apellido (entre 2 y 80 caracteres).';
      return;
    }
    if (contacto.length > 120 || (!EMAIL_RE.test(contacto) && !PHONE_RE.test(contacto))) {
      msg.textContent = 'Ingresá un e-mail o número de WhatsApp válido.';
      return;
    }
    msg.textContent = `¡Gracias, ${nombre}! Te vamos a contactar.`;
    f.reset();
  });
}

const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    const msg = document.getElementById('newsletter-msg');

    if (email.length > 120 || !EMAIL_RE.test(email)) {
      msg.textContent = 'Ingresá un e-mail válido.';
      return;
    }
    msg.textContent = '¡Gracias por suscribirte!';
    e.target.reset();
  });
}
