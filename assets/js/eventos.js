'use strict';

// ── Constants ──
const SAFE_IMG_RE = /^assets\/img\/[A-Za-z0-9._\- %]+\.(?:jpe?g|png|webp)$/i;

function isSafeLocalImage(value) {
  const path = String(value ?? '').trim();
  if (!path || path.includes('..') || path.includes('\\')) return false;
  if (/%2e/i.test(path) || /%5c/i.test(path)) return false;
  return SAFE_IMG_RE.test(path);
}

// ── Rendering ──
function buildEventCard(event) {
  const article = document.createElement('article');
  article.className = 'event';

  const img = document.createElement('img');
  const rawImage = String(event?.image ?? '').trim();
  img.src = isSafeLocalImage(rawImage) ? rawImage : '';
  img.alt = String(event?.title ?? '').slice(0, 120);
  img.loading = 'lazy';

  const body = document.createElement('div');
  const meta = document.createElement('small');
  const year = String(event?.year ?? '').slice(0, 4);
  const place = String(event?.place ?? '').slice(0, 80);
  meta.textContent = `${year} - ${place}`;

  const title = document.createElement('h3');
  title.textContent = String(event?.title ?? '').slice(0, 120);

  body.append(meta, title);
  article.append(img, body);
  return article;
}

// ── Carousel ──
async function initEventos() {
  const track = document.getElementById('events-track');
  const previous = document.getElementById('events-prev');
  const next = document.getElementById('events-next');
  const pageLabel = document.getElementById('events-page');
  if (!track || !previous || !next || !pageLabel) return;
  let start = 0;

  try {
    const response = await fetch('assets/data/eventos.json', { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const events = await response.json();
    if (Array.isArray(events)) {
      const fragment = document.createDocumentFragment();
      for (const ev of events) {
        if (ev && typeof ev === 'object') fragment.appendChild(buildEventCard(ev));
      }
      track.replaceChildren(fragment);
    }
  } catch (error) {
    console.warn('No se pudo cargar el archivo de eventos; se muestran los iniciales.', error);
  }

  function visibleCount() {
    return window.innerWidth <= 480 ? 1 : window.innerWidth <= 900 ? 2 : 4;
  }

  function update() {
    const cards = [...track.children];
    const count = visibleCount();
    const maxStart = Math.max(0, cards.length - count);
    const step = cards[0] ? cards[0].getBoundingClientRect().width + 24 : 0;
    start = Math.min(start, maxStart);
    track.style.transform = `translateX(-${start * step}px)`;
    previous.disabled = start === 0;
    next.disabled = start >= maxStart;
    pageLabel.textContent = cards.length ? `${start + 1}–${Math.min(start + count, cards.length)} de ${cards.length}` : '';
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  window.addEventListener('resize', update);

  function move(direction) {
    const cards = [...track.children];
    if (!cards.length) return;
    const step = cards[0].getBoundingClientRect().width + 24;
    const maxStart = Math.max(0, cards.length - visibleCount());
    start = Math.max(0, Math.min(maxStart, start + direction));
    track.style.transform = `translateX(-${start * step}px)`;
    previous.disabled = start === 0;
    next.disabled = start >= maxStart;
    pageLabel.textContent = `${start + 1}–${Math.min(start + visibleCount(), cards.length)} de ${cards.length}`;
  }

  update();
}

document.addEventListener('DOMContentLoaded', initEventos);
