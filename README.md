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

El catálogo está en src/components/balam/services.ts. Los recursos visuales y sus créditos están en public/. No hay dependencias de archivos ni variables de entorno de Jaguar.

Pendientes del cliente: WhatsApp, dirección exacta y fotografías de trabajos propios. El diálogo prepara una consulta y no envía mensajes ni confirma reservas. Las imágenes de inspiración se identifican como tales.

Para publicar, configurar NEXT_PUBLIC_SITE_URL con el dominio definitivo (véase .env.example).
