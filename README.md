# BALAM Beauty & Aesthetics

Proyecto independiente de Jaguar Society Studio. Contiene únicamente la web de BALAM, con sus propios componentes, fotografías, estilos, configuración y dependencias.

## Desarrollo

Desde esta carpeta, con Node.js 22 o superior y pnpm:

```powershell
pnpm install
pnpm dev
```

Abrir http://127.0.0.1:3001. Jaguar utiliza el puerto 3000 en su propia carpeta.

## Producción local

```powershell
pnpm build
pnpm start
```

Páginas: /, /servicios, /servicios/{categoria}, /novias, /esencia y /contacto. Experiencia está en /#experiencia.

La navegación principal está siempre visible, también en móvil, y mantiene a la vista el acceso a reservas. No depende de un menú desplegable. Las páginas interiores muestran la ruta de navegación y enlaces para continuar; el catálogo y las fichas ofrecen acceso directo a las siete especialidades. `site-navigation.tsx` y su módulo CSS concentran esta estructura. La cabecera fija ajusta el desplazamiento a Experiencia según su altura real. La portada y las secciones del inicio conservan su composición.

### Estructura actual y experiencia

La portada y «El universo BALAM» se conservan; una comprobación de código compara su contenido con la versión aprobada. Experiencia se centra en cómo quiere sentirse la visitante: En calma, Más tú y Lista para brillar. Cada elección cambia la imagen y el relato con una transición suave y ofrece acceso directo a la especialidad. La imagen también enlaza al servicio. Las tres opciones avanzan cada seis segundos mientras la sección está visible, con pausa y reanudación explícitas. Se detiene al elegir con el puntero, al interactuar mediante teclado, al ocultar la pestaña o salir de la sección. La preferencia de movimiento reducido mantiene el cambio manual.

Servicios utiliza búsqueda y un índice fotográfico de siete especialidades. En escritorio, el foco o el puntero cambia la vista previa; en móvil se muestran los destinos con sus miniaturas. Las fichas mantienen fotografías, precios, detalles y acceso a la agenda de prueba, organizadas en filas. Novias tiene una composición propia y cuatro opciones. Contacto y pie reúnen los canales sin repetir llamadas a reservar. La agenda conserva su funcionamiento y comparte la paleta vino y beige.

El [nuevo informe de referencias](research/2026-12-13-design/informe.html) documenta 383 páginas retenidas de 78 marcas, después de 403 respuestas leídas, 20 exclusiones y 47 solicitudes fallidas. Se distingue la lectura estructural automatizada de una selección cualitativa y siete referencias visuales utilizables con limitaciones. No se afirma haber inspeccionado visualmente todas las URLs ni se inventan métricas de tráfico o conversión.

Sobre BALAM permanece retirado; /esencia redirige a /. Las fotografías son de inspiración, no resultados de BALAM, y sus créditos constan en public/credits.html. Los 67 servicios, sus precios y los textos detallados se conservan.

## Investigación y descubrimiento de servicios

El [informe del 12 de diciembre de 2026](research/2026-12-12/informe.html) contiene un inventario filtrable de **277 páginas públicas de 56 dominios**. La lectura estructural automatizada se complementó con páginas seleccionadas leídas en detalle y cinco capturas visuales; no se afirma haber inspeccionado visualmente todas las URLs. Se registran solicitudes fallidas y redirecciones excluidas. La comparación de tráfico usa el ranking público de Similarweb con su periodo explícito, sin inventar visitas ni extrapolar conversiones.

`/servicios` ofrece búsqueda por nombre, las siete especialidades en tarjetas compactas y una vista de los 67 servicios. Los resultados permiten consultar detalles o abrir la agenda directamente con el servicio elegido. Se conserva la consulta al volver desde una categoría mediante `?buscar=...`; `?ver=todos` abre el catálogo completo. La búsqueda acepta tildes y variantes como Softgel/Soft gel o Polygel/Poligel. Las fichas de categoría tienen búsqueda propia y una opción para ampliar al catálogo cuando no hay coincidencias. Los precios originales se conservan y el inicio no cambia.

Los componentes son `service-discovery.tsx`, su módulo CSS y `service-search.ts`. Las pruebas se ejecutan con `pnpm test` e incluyen calendario, disponibilidad y búsqueda. La investigación se guarda fuera de `public/` y no aparece en la experiencia de las clientas.

El catálogo está en src/components/balam/services.ts. Los recursos visuales y sus créditos están en public/. No hay dependencias de archivos ni variables de entorno de Jaguar.

Contacto configurado en `src/lib/business.ts`: teléfono/WhatsApp +593 99 535 4529, balamaesthetics@gmail.com y el enlace de Google Maps entregado por el cliente. Pendientes: dirección escrita, horarios y fotografías de trabajos propios. Las imágenes de inspiración se identifican como tales.

Para publicar, configurar NEXT_PUBLIC_SITE_URL con el dominio definitivo (véase .env.example).

## Agenda de citas

Los botones «Reservar mi cita» abren una ventana con cuatro pasos: servicio, profesional, fecha/hora y datos. Las fichas de servicios abren la misma agenda con el servicio seleccionado. Se adaptó el flujo de Jaguar sin compartir archivos, credenciales ni datos entre proyectos.

**Estado actual: modo de prueba.** El catálogo conserva los 67 servicios y sus precios. Perfiles, duraciones y horarios son ejemplos identificados como tales. «Finalizar prueba» completa el recorrido únicamente en el navegador; no envía datos de clientes, no persiste nada y no reserva un horario. `POST /api/bookings` devuelve 503 mientras la agenda real esté desactivada. Los formularios se reinician al abrir una nueva prueba. No se utiliza localStorage.

El calendario usa America/Guayaquil, impide fechas pasadas, días cerrados y fechas fuera de los próximos 90 días. La disponibilidad considera la duración del servicio; cambiar servicio, profesional o fecha invalida la hora elegida. El catálogo, profesionales y disponibilidad salen del servidor, con respuestas sin caché. Se contemplan carga, errores, ausencia de horarios y reintento.

### Preparar la agenda real cuando el cliente entregue los datos

1. Completar `src/lib/booking-settings.json`: profesionales con identificadores únicos y categorías que atienden; duración en minutos de cada servicio; horario, días de apertura (0 domingo, 6 sábado), intervalo de inicio y horizonte de reserva. Los identificadores de los servicios se consultan en `/api/catalog`. La configuración inicial tiene `approved: false`, profesionales vacíos y ninguna duración real.
2. Confirmar el horario y los protocolos, los servicios clínicos (la agenda los presenta como cita de valoración), precios, responsable de los datos y condiciones de atención antes de marcar `approved: true`.
3. Crear una base PostgreSQL **exclusiva de BALAM**. Configurar su `DATABASE_URL` en `.env` (archivo ignorado por Git). No utilizar la conexión de Jaguar. Ejecutar `pnpm db:generate` y `pnpm db:push` sobre esa base vacía. No se carga información de ejemplo en la base.
4. Configurar el proveedor de correo con las variables SMTP de `.env.example`. No se envían mensajes durante la demo. El correo real es una confirmación individual de la reserva; no incluye campañas ni recordatorios.
5. Completar la revisión descrita en la sección legal y aprobar `src/lib/legal-settings.json`. Definir `BOOKINGS_ENABLED=true`, recompilar y reiniciar. El servidor exige también configuración operativa y legal aprobada y completa; si falta cualquier requisito, conserva el modo de prueba. Verificar una reserva de prueba contra la base y el proveedor reales antes de abrir al público.

La ruta real valida los datos en servidor, consulta otra vez el horario, comprueba solapamientos mediante una transacción serializable de PostgreSQL y guarda la duración/precio/nombres como referencia de esa cita. Un `requestId` evita repetir una reserva al reintentar una petición. Los horarios ocupados se excluyen de disponibilidad. Si SMTP falla, la cita permanece guardada y la interfaz avisa de que el correo no se envió. Los datos personales no se devuelven en las APIs públicas de catálogo/disponibilidad.

La persistencia y el correo están implementados pero **no se han conectado ni probado contra proveedores reales**. La administración de citas no forma parte de esta ventana pública; se puede añadir el panel de gestión cuando se definan los responsables y permisos. No hay pagos ni cancelación automática desde la web.

## Revisión de privacidad y condiciones — 13 de diciembre de 2026

El [informe documental](legal/2026-12-13/informe.html) y su [lista de pendientes](legal/2026-12-13/checklist.json) recogen fuentes oficiales ecuatorianas, límites de la revisión y decisiones que debe confirmar el negocio. No constituyen certificación jurídica ni autorización sanitaria.

Se añadieron `/privacidad`, `/cookies`, `/condiciones`, `/aviso-legal` y `/accesibilidad`, enlazadas desde el pie. Son borradores identificados como versión de prueba y con `noindex`; deben finalizarse y revisarse antes de publicar. No se inventaron titular, RUC, domicilio legal, plazos de conservación, proveedores ni penalizaciones. La configuración `src/lib/legal-settings.json` mantiene la agenda real desactivada hasta completar la identificación y las revisiones; marcar casillas no sustituye los procedimientos ni la validación profesional.

El formulario enlaza privacidad y condiciones antes de recoger los datos. La lectura del aviso se registra por separado de cualquier consentimiento publicitario o clínico; no existen campañas ni recogida de historias clínicas en este flujo. La API preparada para citas reales exige la versión del aviso y guarda su fecha de reconocimiento. El esquema Prisma incorpora `privacyNoticeVersion` y `privacyAcknowledgedAt`: no se ejecutaron cambios en ninguna base de datos. Si existiera una base anterior, preparar una migración y una estrategia para sus registros, sin inventar reconocimientos retrospectivos.

Las fuentes Bodoni Moda y Manrope se sirven desde el propio sitio mediante `next/font`, con licencias OFL en `public/licenses`. La comprobación local del navegador pasó de conexiones a Google Fonts a conexiones exclusivamente al sitio. En inicio, servicios y contacto no se observaron cookies, `localStorage` ni `sessionStorage`; los registros están en `legal/2026-12-13/network-before.json` y `network-after.json`. No se añadió un banner sin rastreadores opcionales. Repetir la auditoría con el dominio, alojamiento, CDN y cualquier analítica definitivos antes de decidir el mecanismo de consentimiento.

Se configuraron CSP, política de referencia, bloqueo de marcos y otras cabeceras. Su comprobación local no sustituye una evaluación de seguridad ni de accesibilidad completa. Quedan pendientes proveedores y contratos, conservación y borrado de copias, gestión de derechos e incidentes, condiciones comerciales definitivas, permisos de imágenes, valoración de servicios sanitarios y necesidad de delegado de protección de datos. Los textos públicos deberán actualizarse para reflejar las decisiones y la operación reales antes de activar reservas.
