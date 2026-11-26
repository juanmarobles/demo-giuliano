# NUVIO Marketplace - Demo frontend

Demo funcional de frontend para presentar el flujo del marketplace. No utiliza backend.

## Ejecutar
```bash
npm install
npm run dev
```

Abrir la URL que informa Vite (normalmente http://localhost:5173).

## Recorrido sugerido
1. Entrar a `/catalog` y explorar el catálogo.
2. Abrir un vehículo y enviar una consulta.
3. Entrar a `/admin` para ver la consulta registrada.
4. En administración, crear/editar vehículos, cargar imágenes, cambiar estado y publicar/ocultar.
5. Volver al catálogo para comprobar los cambios.

## Persistencia
Vehículos, publicaciones y consultas se guardan en `localStorage` del navegador. Para reiniciar los datos de demostración, abrir DevTools > Application > Local Storage y borrar:
- `nuvio_demo_vehicles_v1`
- `nuvio_demo_leads_v1`

## Importante
- Es una demostración visual y funcional exclusivamente frontend.
- No hay autenticación real, backend, base de datos, pagos, webhooks ni envío real de consultas.
- El botón de reserva solo muestra un aviso; la lógica de señas queda pendiente de definir con el cliente.
- Las imágenes iniciales son recortes de las referencias visuales proporcionadas para esta demo.
- Las imágenes agregadas desde el formulario se guardan como Data URL en localStorage. Para evitar superar el límite del navegador, la demo limita cada imagen a 900 KB. En producción se usará almacenamiento externo.
