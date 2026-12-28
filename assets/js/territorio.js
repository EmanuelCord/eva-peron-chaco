'use strict';

// ── Constants ──
const DEFAULT_LOCALIDADES = [
  { nombre: 'Resistencia', lat: -27.4519, lng: -58.9856 },
  { nombre: 'Barranqueras', lat: -27.4823, lng: -58.9334 },
  { nombre: 'Fontana', lat: -27.4185, lng: -59.0378 },
  { nombre: 'Puerto Vilelas', lat: -27.5159, lng: -58.9418 },
  { nombre: 'Colonia Benítez', lat: -27.3296, lng: -58.9502 },
  { nombre: 'Selvas del Río de Oro', lat: -26.8023, lng: -58.9572 },
  { nombre: 'General José de San Martín', lat: -26.5380, lng: -59.3420 },
  { nombre: 'Presidencia Roca', lat: -26.1420, lng: -59.5958 },
  { nombre: 'Pampa del Indio', lat: -26.0480, lng: -59.9416 },
  { nombre: 'Presidencia Roque Sáenz Peña', lat: -26.8004, lng: -60.4312 },
  { nombre: 'Villa Ángela', lat: -27.5763, lng: -60.7118 },
  { nombre: 'Juan José Castelli', lat: -25.9473, lng: -60.6203 },
  { nombre: 'Machagai', lat: -26.9260, lng: -60.0484 },
  { nombre: 'Makallé', lat: -27.2080, lng: -59.2888 },
  { nombre: 'Campo Largo', lat: -26.8007, lng: -60.8417 },
  { nombre: 'San Bernardo', lat: -27.2873, lng: -60.7111 },
  { nombre: 'Las Palmas', lat: -27.0507, lng: -58.6777 },
  { nombre: 'La Leonesa', lat: -27.0421, lng: -58.7054 },
  { nombre: 'El Espinillo', lat: -25.4068, lng: -60.4495 },
  { nombre: 'La Tigra', lat: -27.1106, lng: -60.5878 },
  { nombre: 'Avia Terai', lat: -26.6866, lng: -60.7281 },
  { nombre: 'Fuerte Esperanza', lat: -25.1602, lng: -61.8442 },
  { nombre: 'El Sauzalito', lat: -24.4298, lng: -61.6865 },
  { nombre: 'Miraflores', lat: -25.6498, lng: -60.9266 },
  { nombre: 'Las Breñas', lat: -27.0892, lng: -61.0836 },
  { nombre: 'Taco Pozo', lat: -25.6159, lng: -63.2680 },
  { nombre: 'Presidencia de la Plaza', lat: -27.0034, lng: -59.8457 },
  { nombre: 'Colonia Aborigen Chaco', lat: -26.9559, lng: -60.2029 }
];

// ── Helpers ──
function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function createPopupNode(nombre) {
  const strong = document.createElement('strong');
  strong.textContent = nombre;
  return strong;
}

function isValidLocalidad(entry) {
  if (!entry || typeof entry !== 'object') return false;
  const { nombre, lat, lng } = entry;
  return (
    typeof nombre === 'string' &&
    nombre.trim().length > 0 &&
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lng === 'number' &&
    Number.isFinite(lng)
  );
}

// ── Map initialization ──
function initTerritorio() {
  const mapEl = document.getElementById('territory-map');
  const searchInput = document.getElementById('localidad-search');
  const localidadList = document.getElementById('localidad-list');
  const toggleButton = document.getElementById('toggle-localidades');
  const filtersPanel = document.getElementById('filters-panel');

  if (!mapEl || !localidadList || typeof L === 'undefined') return;

  const map = L.map(mapEl).setView([-26.5, -60.5], 7);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19
  }).addTo(map);

  let activeButton = null;
  const entries = [];

  if (toggleButton && filtersPanel) {
    toggleButton.addEventListener('click', () => {
      const isOpen = filtersPanel.classList.toggle('is-open');
      toggleButton.setAttribute('aria-expanded', String(isOpen));
      toggleButton.textContent = isOpen ? 'Cerrar' : 'Filtrar';
    });
  }

  function closeMobilePanel() {
    if (!toggleButton || !filtersPanel || window.innerWidth >= 1024) return;
    filtersPanel.classList.remove('is-open');
    toggleButton.setAttribute('aria-expanded', 'false');
    toggleButton.textContent = 'Filtrar';
  }

  function focusEntry(entry) {
    if (activeButton) activeButton.classList.remove('is-active');
    entry.button.classList.add('is-active');
    activeButton = entry.button;

    map.flyTo(entry.marker.getLatLng(), 10, { duration: 1.2 });
    entry.marker.openPopup();
    entry.button.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderLocalidades(data) {
    const localidades = Array.isArray(data) ? data.filter(isValidLocalidad) : [];
    if (!localidades.length) return;

    const puntos = [];
    const fragment = document.createDocumentFragment();

    for (const localidad of localidades) {
      const nombre = localidad.nombre.trim().slice(0, 120);
      const marker = L.marker([localidad.lat, localidad.lng]).addTo(map);
      marker.bindPopup(createPopupNode(nombre));

      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'localidad-item';
      button.textContent = nombre;

      const entry = {
        nombre,
        searchKey: normalizeText(nombre),
        marker,
        li,
        button
      };

      marker.on('click', () => focusEntry(entry));
      button.addEventListener('click', () => {
        closeMobilePanel();
        focusEntry(entry);
      });

      li.appendChild(button);
      fragment.appendChild(li);
      entries.push(entry);
      puntos.push([localidad.lat, localidad.lng]);
    }

    localidadList.replaceChildren(fragment);

    if (searchInput) {
      searchInput.addEventListener('input', event => {
        const query = normalizeText(event.target.value);
        for (const entry of entries) {
          entry.li.hidden = query.length > 0 && !entry.searchKey.includes(query);
        }
      });
    }

    map.fitBounds(puntos, { padding: [30, 30] });
  }

  fetch('assets/data/localidades.json', { credentials: 'same-origin' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(renderLocalidades)
    .catch(error => {
      console.warn('No se pudo cargar localidades.json; se usan los datos incluidos.', error);
      renderLocalidades(DEFAULT_LOCALIDADES);
    });
}

document.addEventListener('DOMContentLoaded', initTerritorio);
