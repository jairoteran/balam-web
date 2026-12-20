# Validación de la preparación para VPS

17 de diciembre de 2026. No se ha conectado una VPS ni un dominio real.

## Comprobado en este equipo

- 16 pruebas de calendario, catálogo, búsqueda, restricciones operativas/legales, entorno de producción, origen y limitación de intentos: aprobadas.
- TypeScript y compilación Next.js standalone con un origen HTTPS de ensayo: correctos.
- Arranque mediante el mismo wrapper utilizado por Docker: correcto con la agenda demo. Se rechazan un origen HTTP y la solicitud de activar una agenda incompleta antes de abrir el servidor.
- Prueba HTTP de Inicio, Servicios, Novias, Contacto, cabeceras, catálogo y bloqueo de POST de reservas en el servidor de producción: aprobada.
- Recursos y fuentes, hidratación bajo CSP, Inicio móvil y apertura de la agenda probados en navegador sobre producción.
- Salud con PostgreSQL no disponible: devuelve 503 y un mensaje público sin detalles internos. No se ha probado una conexión PostgreSQL válida localmente.
- Preflight de configuración con datos ficticios: acepta valores de formato válido, rechaza marcadores y no imprime credenciales.
- Sintaxis de los scripts Bash y YAML de Compose/Actions: comprobada. La aplicación y PostgreSQL no publican puertos en el Compose de producción.
- pnpm audit --prod --audit-level high: no encontró vulnerabilidades conocidas en esta revisión. No equivale a una auditoría de seguridad completa.

## Preparado y pendiente de ejecutar con Docker

Este equipo no tiene Docker instalado. No se ha ejecutado una construcción de imagen Linux, Caddy, una migración PostgreSQL real ni la copia/restauración de PostgreSQL. El workflow production-check.yml construye la imagen, valida Caddy, prueba la aplicación con PostgreSQL, verifica el usuario limitado, aplica de nuevo la migración y restaura un volcado en una base temporal. Se ejecutará cuando los archivos lleguen a GitHub; no se afirma que ese workflow haya pasado.

La emisión real de certificados requiere el dominio del cliente apuntando a la VPS y sus puertos disponibles. SMTP, horarios, profesionales, permisos operativos y documentos finales siguen pendientes; las reservas permanecen desactivadas.

## Lista de lanzamiento y móvil

- Compilación final con indexación y Google Analytics desactivados por defecto: correcta.
- 16 pruebas unitarias y TypeScript: correctos.
- 16 páginas revisadas en navegador de producción: títulos únicos, descripciones, canonical, imágenes sociales, enlaces internos y texto alternativo. Ningún enlace interno roto ni hallazgo en el contraste de texto evaluado.
- 404 devuelve 404; sitemap/robots, manifest e iconos responden correctamente.
- GA4 ensayada con identificador ficticio y todas las conexiones de Google interceptadas: cero solicitudes antes de consentir o al rechazar; script y páginas manuales tras aceptar; retirada y eliminación de cookie simulada; señal GPC respetada. No se verificó una cuenta real de Google.
- Recorrido demo con validación de teléfono, campo antispam y agradecimiento: correcto, sin confirmar citas reales.
- Revisión táctil emulada: 320×568, 360×640, 375×667, 390×844, 430×932, 844×390. Sin desbordamientos ni colisiones de logo/CTA. Fichas, transferencia a reserva, cierre y recuperación de scroll correctos. El campo enfocado permanece visible al reducir el viewport a 390×360. Capturas revisadas.
- Medición local emulada (caché fría, 1,6 Mbps, 150 ms y CPU ×4): TTFB 168 ms; LCP 1364 ms; recursos 543 KiB. No es una medición de la VPS ni un resultado de PageSpeed.
- Auditoría de dependencias de producción: sin vulnerabilidades conocidas en la consulta realizada. Referencias de variables de contraseña/base/SMTP ausentes de los paquetes JavaScript del cliente examinados.

Siguen pendientes Docker/Linux, HTTPS real, dispositivos físicos, identidad y aprobación legal definitivas, configuración de la cuenta GA4 y proveedores de citas/correo. La guía vigente está en PRODUCCION-CHECKLIST.md.
