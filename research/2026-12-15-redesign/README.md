# Reconstrucción editorial de BALAM · 15 diciembre 2026

Tipo: lugar / estudio de belleza. Objetivo principal: encontrar un servicio y preparar una cita de prueba.

El cliente pidió cambiar por completo estructura, organización, colores y animaciones. Se sustituye el sistema anterior por porcelana #FAF9F6, carbón #222321 y albaricoque #F3CBB6. El naming original se muestra en versión monocromática, preservando proporciones. Las tipografías DM Sans e Instrument Serif se sirven con next/font y licencias OFL locales.

## Referencias de esta revisión
- https://townhousebeauty.com/ — jerarquía de servicios y acción de reserva.
- https://paint-box.com/ — fotografía, agrupación por categorías y separación de la visita al estudio.
- https://www.dryby.co.uk/ — presencia breve de contacto y ubicaciones.
- https://www.dynamologic.com/portfolio/belle-cour/ — caso de estudio, no inspección visual del sitio final.
- https://blowltd.com/ — recorrido de selección y reserva; no se copiaron sus servicios a domicilio ni promesas.
- https://dribbble.com/shots/27980000-Luxury-Beauty-Salon-Website-UI-UX-Design — concepto editorial, no negocio ni evidencia de conversión.

Se revisó la estructura publicada de las fuentes anteriores. No se afirma haber inspeccionado cientos de páginas visualmente. Algunas URLs con www fallaron; Townhouse y Paintbox abrieron en sus dominios canónicos. Facegym no pudo abrirse. No se descargaron sus fotografías ni se copiaron reseñas.

## Composición nueva
Cabecera con menú a la izquierda, naming centrado y agenda a la derecha. Portada con gran título, collage de tres imágenes y acceso directo a servicios. Carta editorial de tres cuidados con los restantes accesibles como enlaces. Sensaciones en panel albaricoque con imagen arqueada a la derecha, selección manual y rotación 3,5 s. Novias en composición editorial con cuatro opciones en columnas. Contacto mediante canales completos y enlace al mapa. Pie con invitación, contacto y navegación compacta.

Catálogo reconstruido: especialidad visible al abrir, selector lateral, búsqueda global y seis resultados por página. Los filtros no exigen pasar por una pantalla de categorías. Las rutas de especialidades continúan accesibles. Detalles en un drawer lateral con técnica, pasos, cuidados y precio. La agenda es un diálogo centrado de una columna, opciones en dos columnas, resumen y progreso lineal de cuatro pasos.

## Movimiento
Se elimina el texto de letras volteadas y los paneles que expandían su ancho. Se utiliza revelado de imagen mediante recorte, estados de interacción breves y pasos de agenda con entrada horizontal de 180 ms. El componente de imágenes adaptado de Uilora pasa a un barrido lateral; Motion sigue como motor compartido. Se respetan movimiento reducido, teclado y pausa de la rotación. Las licencias históricas se conservan para los archivos originales; no se afirma que Vengeance FlipText siga montado en la portada.

## Datos y límites
Los 67 servicios y precios originales se conservan. Las fotos son referencias licenciadas, no resultados propios ni instalaciones reales. No se inventaron testimonios, profesionales reales, horarios operativos ni identidad legal. Agenda demo y bloqueo legal de reservas reales permanecen activos. Jaguar no se modifica. El parche de la versión previa está en .taste-skill/rebuild-2026-12-15/before.patch.

## Verificación
Build de producción, TypeScript y 10 pruebas unitarias correctos. En navegador: 67 servicios exactos en 12 páginas, búsqueda de Soft gel, detalle lateral, preselección de Poligel y recorrido de cuatro pasos de reserva sin envío. Teclado, Escape, foco y movimiento reducido correctos a 1024/768/390/320. Páginas principales y privacidad comprobadas a 1920/1440/1024/768/390/320 sin desbordamiento, con fotos cargadas y un único h1. Capturas de Inicio, Servicios y Novias revisadas; artefactos locales en .taste-skill/rebuild-2026-12-15. Cambios locales sin publicar esta revisión.

El gate genérico del skill no produjo una auditoría actual válida: reutilizó hallazgos anteriores al fallar su conexión a Chrome. Se intentó una ejecución nueva de consistency.mjs con Edge explícito y terminó con Chrome exited early (0). Ese informe no se presenta como aprobado ni como evidencia de la versión nueva. Las comprobaciones de esta entrega son las pruebas Playwright, las capturas del kit revisadas y los checks de compilación registrados arriba.
