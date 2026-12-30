# Portafolio de Johandry Maldonado

Portafolio bilingüe desarrollado con Vite, TypeScript y CSS. Requiere Node.js 20.19+ o 22.12+.

## Desarrollo local

```sh
npm install
npm run dev
npm run build
npm run preview
```

En PowerShell, usa `npm.cmd` si la política de ejecución bloquea `npm.ps1`. El build comprueba TypeScript y escribe la salida en `dist/`. La opción `base: './'` permite servir esa carpeta en la raíz de un dominio o en un subdirectorio.

## Idiomas y contenido

El parámetro `?lang=es` o `?lang=en` tiene prioridad sobre el idioma guardado. El selector actualiza la URL, la interfaz, los metadatos y el enlace de descarga del CV. Los textos y enlaces se mantienen en `src/data/content.ts`.

## Incorporar un respaldo de landing

1. Guarda las capturas y el respaldo bajo `public/backups/<id>/`. Si el respaldo es una página estática, incluye sus archivos asociados y conserva sus rutas relativas.
2. Añade una entrada al array `PRODUCT_BACKUPS` de `src/data/productBackups.ts`. Usa un `id` único, el `title` de la landing, la marca en `store` y su plataforma en `platform`.
3. En `desktopImage`, `mobileImage` y `archiveUrl`, indica las rutas desde `public/`. Por ejemplo, `/backups/<id>/desktop.webp`, `/backups/<id>/mobile.webp` y `/backups/<id>/index.html`. Escribe las descripciones en `summaryEs` y `summaryEn` y registra las etiquetas en `tags`.
4. Ejecuta el build y, en la vista previa, comprueba las dos capturas del modal y el enlace al respaldo.

La galería muestra un estado de espera mientras el array esté vacío. Al añadir entradas, cada tarjeta abre un modal con vistas de escritorio y móvil.
