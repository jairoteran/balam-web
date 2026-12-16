# BALAM: reconstrucción desde la marca · 14 diciembre 2026

Negocio: salón de belleza (place). Acción: explorar servicios y preparar una cita de demostración.

## Identidad revisada
Se renderizaron las 24 páginas del manual original entregado y se revisaron las páginas de color y tipografía en tamaño completo. Página 15: vino #451118 y beige #E9E2DE. Página 16: Megantz Regular y Raleway Medium. El archivo Megantz entregado indica Personal-Use: no se incluye como fuente web. Raleway se sirve localmente con next/font y licencia SIL OFL verificada. Se reutilizan el naming, el isotipo y el logotipo completo originales, sin redibujarlos. El marfil #F7F3F0 es un apoyo de interfaz, no un tercer color corporativo.

## Referencias consultadas en esta revisión
- https://dearsundays.com/ — separar visita, categorías y reserva; no copiar tienda, afirmaciones veganas ni reseñas.
- https://www.planetfab.com/portfolio/julien-farel-salon-spa-website-redesign/ — caso de estudio sobre fotografía, coherencia de marca y simplificación de recorridos.
- https://www.julienfarel.com/ — jerarquía de especialidades y cuidado personal.
- https://webflow.com/made-in-webflow/website/elegantnast2 y https://elegantnast2.webflow.io/ — plantilla de belleza minimalista; no son evidencia de resultados comerciales.
- https://augustinusbader.com/en-uk — organización de categorías; no incorporar flujos de venta ajenos al salón.
- https://www.hershesons.com/ — distinguir servicios, ubicaciones y acción de reserva.
- Conceptos de diseño, no salones operativos: https://dribbble.com/shots/27361739-VELINA-Luxury-Beauty-Salon-Landing-Page-UI y https://dribbble.com/shots/26776749-Bloom-Studio-Look-Premium-Salon-Website-Design

La lectura web de estas fuentes es estructural; no equivale a inspeccionar cientos de páginas visualmente. Los inventarios de las revisiones anteriores se conservan en sus carpetas originales. Guerlain no pudo abrirse. La documentación de gsap.matchMedia mostró una verificación del navegador; no se presenta como revisada por completo.

## Movimiento
Referencias técnicas: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ , https://developer.mozilla.org/en-US/docs/Web/API/Element/animate y https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion . La implementación utiliza Web Animations e IntersectionObserver nativos: entrada del retrato, revelados breves, zoom contenido y estados de botones. No se añadió GSAP ni scroll controlado. Reduced motion desactiva las animaciones y la reproducción automática de Experiencia. La rotación de seis segundos se conserva por petición expresa del cliente.

## Composición implementada
Portada dividida: retrato a la izquierda, panel beige, isotipo y texto a la derecha. Experiencia compacta con tres elecciones horizontales, imagen y relato sincronizados. Tres accesos fotográficos a Servicios, Novias y Contacto. Márgenes iguales. Cabecera con navegación visible también en móvil y estado correcto para #experiencia. Directorio de servicios en dos columnas fotográficas, búsqueda y seis resultados por página. Fichas con fotografía, precio prominente y acciones claras. Interiores, ventanas y pie comparten colores. El pie utiliza el logotipo completo.

## Límites y verificación
Las fotos son inspiración con créditos, no trabajos ni instalaciones reales de BALAM. Los 67 servicios y precios se conservan. Las reservas siguen en modo de prueba y la operación real continúa bloqueada. No se inventaron horarios, personal, reseñas ni identidad legal.

Build de producción y 10 pruebas unitarias correctos. Navegación, historial, catálogo completo paginado, filtros, detalles y preselección de reservas verificados en navegador. Sin desbordamiento a 1920/1440/1024/768/390/320. Ciclo real de seis segundos 1→2→3→1, pausa, reanudación, interacción manual y reduced motion verificados. Capturas locales de portada escritorio/móvil, catálogo móvil, uñas escritorio y ventana de Soft gel revisadas en .taste-skill. Cambios aún locales, sin publicar esta revisión en GitHub/Vercel.

El verificador visual genérico del skill no pasó: exige secciones de pantalla completa, prohíbe revelados de scroll y rechaza el teléfono real y ciertos títulos editoriales. Se conserva la petición del cliente de poco scroll, movimiento y contacto real. Se atendieron los hallazgos materiales: contraste del texto sobre foto retirando la etiqueta, texto secundario más oscuro, controles táctiles de 44 px y altura del hero vinculada a la cabecera. Las validaciones funcionales se registran por separado; no se presenta el gate genérico como aprobado.

## Inicio unificado · segunda revisión
Por petición del cliente se quitó Experiencia del menú y su acceso secundario de portada. Inicio permanece seleccionado en toda la página, también con el hash histórico #experiencia. El retrato ocupa aproximadamente el 62% del hero en escritorio; los bloques fotográficos de sensaciones y de acceso a Servicios/Novias se amplían. Se retira la tercera tarjeta de Contacto porque ya está accesible en el menú y el pie. El recorrido de sensaciones conserva sus tres opciones y su reproducción automática. El menú móvil pasa de cinco a cuatro columnas. Build correcto; comprobación en navegador de los cuatro enlaces, Inicio activo, navegación a Servicios, imágenes decodificadas y ausencia de desbordamiento a 1920/1440/1024/768/390/320.
La rotación real de seis segundos, la pausa y reanudación, la selección manual y el modo de movimiento reducido también se verificaron tras esta integración. En móvil se equilibró la altura de portada para conservar una fotografía amplia y acercar el acceso a servicios al primer pantallazo.

## Ajustes fotográficos y movimiento · tercera revisión
Se recupera la interacción original de paneles que se expanden al pasar el cursor y al recibir foco de teclado. Son tres accesos principales (Servicios, Novias, Contacto), acompañados por cuatro accesos fotográficos a uñas, mirada, faciales y corporales. En móvil se apilan los paneles; con movimiento reducido se anula la expansión y el zoom. Experiencia cambia ahora cada 3500 ms por nueva petición del usuario; pausa y controles manuales permanecen. Servicios combina título y buscador en una fila y presenta tres columnas de especialidades en escritorio. Novias utiliza una portada fotográfica de ancho completo y alto de pantalla disponible, conservando los cuatro servicios y precios. La agenda y el catálogo no cambian semánticamente. Ciclo real 1→2→3→1, pausa/reanudación, controles manuales y modo de movimiento reducido comprobados para el nuevo intervalo.

## Bibliotecas propuestas por el usuario
Se integran adaptaciones reales de ForgeUI Animated Form, Vengeance UI FlipText y Uilora Image Backed Tabs, junto a Motion 15.0.2. El registro de StaggeredGrid de Vengeance contiene una composición GSAP distinta a la API abreviada de su documentación; se descarta y se utiliza FlipText cuyo código fuente se revisó. Uilora ofrece código gratuito público en la página del componente; no fue necesario activar su MCP ni compartir credenciales. Créditos y licencias en README y public/credits.html. El progreso circular sigue los pasos completados de la agenda, la portada entra una sola vez y las fotos cambian por el estado de sensaciones ya existente. Se mantiene el modo de prueba y la preferencia de movimiento reducido.
Verificación de la integración: TypeScript y build de producción correctos, 10 pruebas unitarias, recorrido completo de cuatro pasos de la agenda sin POST de reserva, teclado/Escape/foco a 1024/768/390/320, ciclo de 3,5 s y movimiento reducido correctos. La revisión de seis tamaños confirma que no se alteraron el menú, los paneles, las cuatro opciones de novia ni el catálogo. Captura de la agenda final en .taste-skill/library-booking.png.
