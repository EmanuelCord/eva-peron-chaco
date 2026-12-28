# Agrupación Eva Perón – Sitio web

Sitio estático en HTML, JavaScript y Tailwind CSS, publicado con GitHub Pages. Los encuentros y la galería se actualizan manualmente editando archivos JSON; no hay panel de administración ni credenciales dentro del sitio.

## Desarrollo local

Requisitos: Node.js 22 o superior.

```sh
npm ci
npm run dev:css
```

Abrí `index.html` con Live Server (no con doble clic, porque el navegador bloquea `fetch` desde `file://`). Para compilar la hoja de producción:

```sh
npm run build:css
```

## Cargar encuentros

Editá `assets/data/eventos.json`. Cada objeto representa una tarjeta; agregá o quitá objetos para actualizar el slider. Ordenalos del más reciente al más antiguo:

```json
{
  "year": 2026,
  "place": "Resistencia, Chaco",
  "title": "Nombre del encuentro",
  "description": "Breve descripción.",
  "image": "assets/img/mi-foto.jpg"
}
```

Subí la foto a `assets/img/` y escribí su ruta en `image`. El slider muestra cuatro encuentros a la vez en escritorio y ajusta la cantidad en pantallas pequeñas.

## Cargar la galería cronológica

1. Subí cada imagen a `assets/img/`.
2. Editá `assets/data/galeria.json`: agregá el grupo del año y un elemento por imagen con `src` y `title`.

```json
{
  "year": 2026,
  "items": [
    { "src": "assets/img/encuentro.jpg", "title": "Título de la foto" }
  ]
}
```

La galería ordena las imágenes por año descendente y las muestra en un carrusel de cinco imágenes en escritorio y tres en móviles. La leyenda muestra el título y el año del grupo. Si usás fechas opcionales (`date` en formato `AAAA-MM-DD`), ordena las imágenes de ese año por fecha descendente.

## Publicación

El workflow de `.github/workflows/pages.yml` compila Tailwind y publica `index.html` y `assets/` en GitHub Pages cuando hay cambios en `main`.
