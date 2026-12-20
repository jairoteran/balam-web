# BALAM Beauty & Aesthetics

Web independiente de Jaguar, preparada para desplegarse en una VPS Ubuntu con Docker, Caddy y PostgreSQL propios.

## Desplegar

La guía completa está en [docs/VPS.md](docs/VPS.md). Incluye instalación, dominio y HTTPS, configuración de entorno, migraciones, copias, recuperación y actualización.

En la VPS, después de instalar Docker y clonar el repositorio:

```bash
cp .env.production.example .env
chmod 600 .env
# Completar dominio, correo y las dos contraseñas hexadecimales aleatorias.
bash deploy/deploy.sh
```

El despliegue conserva la agenda en modo de prueba. No activar reservas reales hasta completar profesionales, horarios, duraciones, proveedor SMTP y revisión legal. El arranque rechaza la activación con requisitos incompletos.

## Revisión de lanzamiento

Ver [la lista de producción](docs/PRODUCCION-CHECKLIST.md): metadatos, iconos, sitemap, privacidad, Google Analytics con consentimiento, errores, validación y pruebas de móvil. La indexación y la analítica permanecen desactivadas por defecto.

## Desarrollo

Node.js 24 LTS y pnpm 11.25.0:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Abrir http://127.0.0.1:3001. Jaguar permanece en su propia carpeta y puerto.

## Comprobaciones

```bash
pnpm test
NEXT_PUBLIC_SITE_URL=https://tu-dominio-real.com pnpm build
pnpm typecheck
```

Para construir y arrancar en producción, definir NEXT_PUBLIC_SITE_URL con el origen HTTPS definitivo. La imagen Docker lo recibe desde DOMAIN durante la construcción. La compilación necesita acceso a Internet para instalar dependencias y obtener las fuentes; el navegador las recibe localmente.

GitHub Actions comprueba la aplicación, el navegador con/sin analítica y los contenedores Linux. La segunda prueba PostgreSQL, migraciones repetibles, salud, páginas y restauración de copias. Véase [.github/workflows/production-check.yml](.github/workflows/production-check.yml).

## Estado del producto

- Inicio, Servicios, Novias y Contacto; /esencia redirige a Inicio.
- Paleta negro, beige y burdeos; DM Sans e Instrument Serif.
- Carrusel de Inicio con ocho fotografías y experiencia de cuidado de la piel.
- 57 servicios activos: medicina estética, cuidado facial, corporal, cejas/pestañas, novias y maquillaje. Las diez opciones de manicura/pedicura siguen archivadas y desactivadas.
- Tarjetas y fichas con descripciones. Los importes originales se conservan y solo aparecen con Desde en la revisión final de la agenda.
- Agenda de cuatro pasos en modo de prueba: no guarda citas ni envía datos de clientes al finalizar. POST /api/bookings devuelve 503 mientras esté desactivada.
- PostgreSQL y SMTP implementados para la agenda real, pendiente de datos operativos y pruebas con los proveedores definitivos. No incluye panel administrativo, pagos o cancelación automática.
- Fotos de referencia acreditadas en public/credits.html, sin atribuirlas a resultados propios de BALAM.

## Configuración

- src/lib/business.ts: teléfono, correo y dirección proporcionados por el negocio.
- src/components/balam/services.ts: catálogo activo y servicios archivados.
- src/lib/booking-settings.json: horarios, profesionales y duraciones; aprobación desactivada.
- src/lib/legal-settings.json y páginas legales: revisión pendiente; no es certificación jurídica.
- .env.example: variables para desarrollo o servidor Node propio.
- .env.production.example: variables del despliegue Docker.
- prisma/migrations: historial versionado; producción utiliza pnpm db:migrate, no db push.

No compartir credenciales, bases, archivos de entorno ni volúmenes con Jaguar. Los informes anteriores en research/ y legal/ documentan etapas históricas; esta guía y docs/VPS.md describen el despliegue vigente.
