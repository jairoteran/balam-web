# Lista de preparación para publicar

La implementación está preparada para Ubuntu con Docker; el dominio y los servicios reales aún no están configurados. Los controles de privacidad son medidas técnicas, no una certificación jurídica.

| Punto | Implementación y estado |
| --- | --- |
| Privacidad | `/privacidad`, contacto y explicación del tratamiento. Identidad legal del responsable pendiente. |
| Términos | `/condiciones`; diferencia entre demostración, cita real y valoración clínica. Pendiente aprobación del negocio. |
| Secretos | PostgreSQL/SMTP solo en servidor; `.env` fuera de Git e imagen Docker. El ID público de GA4 no es una contraseña. |
| HTTPS y dominio | Caddy, redirección y certificados persistentes. Necesita dominio, DNS y VPS reales. |
| Cookies | GA4 bloqueada hasta aceptar, rechazo, retirada, elección de 180 días y señales de privacidad. Sin ID no se carga Google ni aparece un aviso para herramientas inactivas. |
| Títulos/descripciones | Metadatos propios en páginas, categorías y documentos, títulos únicos y canonical sin búsquedas. |
| Imagen al compartir | `/opengraph-image`, PNG 1200×630, Open Graph y tarjeta Twitter/X. |
| Favicon | ICO 16/32, PNG 32/192/512, Apple 180 y manifest basados en el isotipo entregado. |
| Sitemap/robots | `/sitemap.xml` y `/robots.txt`; indexación desactivada por defecto para las demostraciones. |
| Texto alternativo | Imágenes de contenido con `alt`, verificado en navegador. |
| Compresión | WebP, variantes 480/960/1600, selección responsive y carga diferida fuera de bloques prioritarios. |
| Carga | Recursos/fuentes propios y standalone; medición local reproducible. Repetir con el alojamiento real. |
| Contraste | Revisión de texto sobre fondos planos y revisión visual de negro, beige y burdeos. No equivale a auditoría WCAG completa. |
| Móvil | Navegación visible, reserva fija en cabecera, fotos alineadas, altura del carrusel en horizontal, controles de 44 px y campos de 16 px. Agenda adaptada al viewport reducido. |
| 404 | Página propia con estado 404 y enlaces a Inicio/Servicios. |
| Enlaces | Recorrido de enlaces internos y archivos enlazados. Contacto real facilitado por el negocio. |
| Formularios | Validación nativa/servidor, correo normalizado, dígitos mínimos de teléfono y errores legibles. |
| Antispam | Campo trampa, origen público, límites de cuerpo/intentos y nueva validación de disponibilidad. |
| Analítica | GA4 preparada, apagada sin `NEXT_PUBLIC_GA_ID`. Pruebas con Google simulado, sin enviar datos a una cuenta real. |
| CTA sin scroll | «Preparar mi cita» en portada y reserva visible en la cabecera fija. |
| Carga/errores | Estados de agenda y horarios, reintentos y error general sin detalles internos. |
| Agradecimiento | `/gracias`; visitarla no acredita ni crea una reserva. Ningún dato personal en URL. |
| Citas reales | Continúan desactivadas; pendientes datos operativos, SMTP, revisión legal y pruebas con proveedores reales. |

## Google Analytics 4

1. Crear la propiedad y flujo web del dominio real y obtener el ID `G-...`.
2. Desactivar **Medición mejorada**, incluidos cambios de historial, búsquedas, formularios y enlaces. La integración controla las páginas manualmente para evitar duplicados y consultas del buscador. No añadir además GTM u otro Google tag.
3. Mantener Signals y personalización publicitaria desactivados; revisar conservación, proveedor y condiciones de tratamiento antes de habilitarla.
4. Completar la revisión del negocio y definir `NEXT_PUBLIC_GA_ID=G-ID_REAL` en la VPS; reconstruir con `bash deploy/deploy.sh`.
5. Verificar con una prueba controlada: ninguna conexión antes de aceptar o al rechazar; medición al aceptar; retirada desde «Preferencias de privacidad». Comprobar la cuenta real sin datos personales.

La integración usa consentimiento básico: no solicita el archivo de Google antes de aceptar. Al retirar la elección desactiva el identificador, elimina las cookies `_ga` accesibles al dominio y recarga para descargar el código previamente autorizado. Las páginas se envían sin query string ni fragmento; no se añaden campos o referencias de reservas como eventos. El consentimiento publicitario permanece denegado.

Fuentes: [consentimiento básico](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic), [páginas manuales](https://developers.google.com/analytics/devguides/collection/ga4/views), [información de consentimiento de la SPDP](https://www.spdp.gob.ec/docs/proteccion-de-datos-personales/general/consentimiento/).

## Indexación y pruebas

Una vez revisado el contenido y configurado el dominio, definir `SITE_INDEXING_ENABLED=true` y reconstruir. Comprobar canonical, robots y sitemap; añadirlo a Search Console cuando el titular verifique el dominio. No se promete posicionamiento ni indexación.

El sitemap incluye páginas comerciales y categorías activas; excluye documentos en borrador, agradecimiento, APIs, `/esencia` y manicura/pedicura.

```bash
pnpm test
NEXT_PUBLIC_SITE_URL=https://ci.balam.test pnpm build
pnpm typecheck
pnpm exec playwright install chromium
START_STANDALONE=true EXPECT_ANALYTICS=false REVIEW_MOBILE=true pnpm test:launch
```

Para probar el consentimiento, construir con `NEXT_PUBLIC_GA_ID=G-TEST12345` y ejecutar con `EXPECT_ANALYTICS=true`. El navegador intercepta Google y usa un script simulado. No utilizar un ID real en pruebas automatizadas. Informe y capturas: `test-results/`, excluido de Git. Añadir `MEASURE_PERFORMANCE=true` para medir con caché fría, 1,6 Mbps, latencia de 150 ms y CPU ×4.

Móvil se revisa por emulación de dimensiones/entrada táctil, incluido un viewport reducido que representa el espacio con teclado. Antes de publicar, completar una comprobación en iOS y Android físicos.

GitHub Actions tiene variantes con/sin analítica y conserva el informe móvil como artefacto. Su trabajo Docker comprueba PostgreSQL, roles, migraciones y restauración cuando se ejecute en Linux. Docker no está disponible en el equipo utilizado para preparar los archivos; esa prueba y HTTPS con el dominio real siguen pendientes.

Instalación: [VPS.md](VPS.md). Faltan dominio/servidor, identidad legal, revisión del contenido/proveedores, ID/configuración de GA4 y, para reservas reales, operación y SMTP.
