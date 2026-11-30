# Despliegue de demo-giuliano en GitHub Pages

Este parche configura el frontend Vite que vive en `front/` para publicarse en:

`https://juanmarobles.github.io/demo-giuliano/`

## Archivos incluidos

- `front/vite.config.ts`: usa `/demo-giuliano/` al compilar y `/` durante desarrollo local.
- `front/index.html`: entrada relativa que Vite puede procesar para una URL de proyecto.
- `front/src/App.tsx`: usa `HashRouter` para que las rutas no fallen con 404 al refrescar GitHub Pages; también resuelve imágenes mediante `BASE_URL`.
- `.github/workflows/deploy-pages.yml`: instala dependencias, ejecuta `npm run build` dentro de `front/` y publica `front/dist`.

## Aplicar el parche

Desde la carpeta raíz del repositorio local `demo-giuliano`, extraé/sobrescribí los archivos del ZIP y luego ejecutá:

```bash
git add front/vite.config.ts front/index.html front/src/App.tsx .github/workflows/deploy-pages.yml
git commit -m "Configure GitHub Pages deployment"
git push origin main
```

## Activar Pages

En GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

Después, entrá en **Actions**, abrí `Deploy frontend to GitHub Pages` y comprobá que el workflow termine correctamente. La URL queda publicada cuando el job `deploy` finaliza.

## Desarrollo local

No cambia el comando habitual: dentro de `front/`, `npm run dev` sigue sirviendo la app desde `/`.
