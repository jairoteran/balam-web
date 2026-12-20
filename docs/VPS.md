# Despliegue de BALAM en una VPS Ubuntu

Esta configuración publica la web y mantiene la agenda en **modo de prueba**. No activa reservas reales, envíos de correo ni datos ficticios en la base. La infraestructura se compone de Caddy, Next.js y PostgreSQL exclusivos de BALAM.

## Antes del primer despliegue

- Ubuntu 24.04 LTS, recomendado 2 vCPU, 4 GB de RAM y espacio para imágenes, PostgreSQL y copias.
- Docker Engine y el plugin Compose v2.24 o posterior, instalados mediante la [guía oficial para Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
- `git`, `curl` y `openssl`; un usuario con acceso a Docker.
- Dominio propio con su registro A apuntando a la VPS. Añadir AAAA solamente si la VPS tiene IPv6 operativo.
- Puertos TCP 80 y 443 disponibles y permitidos en el cortafuegos del proveedor; UDP 443 es opcional para HTTP/3. Mantener el acceso SSH que utilices. No abrir 3000 ni 5432.
- Acceso de lectura al repositorio privado, por ejemplo con una clave de despliegue SSH.

La construcción necesita Internet para descargar dependencias, imágenes y las fuentes de Google. Las fuentes se incluyen en el resultado y el navegador las recibe desde BALAM.

Si Jaguar u otra web ya ocupa los puertos 80/443, utiliza un proxy compartido y una entrada para el dominio de BALAM; no arranques dos proxies sobre esos puertos. Este Compose está preparado para una VPS con dichos puertos libres.

## Primera instalación

```bash
git clone --branch codex/balam-web --single-branch git@github.com:jairoteran/balam-web.git balam-web
cd balam-web
cp .env.production.example .env
chmod 600 .env
openssl rand -hex 32
nano .env
```

Completar en `.env`:

```dotenv
DOMAIN=tu-dominio-real.com
ACME_EMAIL=tu-correo-real@tu-dominio-real.com
POSTGRES_PASSWORD=los_64_caracteres_hexadecimales_generados
APP_DATABASE_PASSWORD=otra_contraseña_hexadecimal_aleatoria_de_64_caracteres
BOOKINGS_ENABLED=false
SITE_INDEXING_ENABLED=false
NEXT_PUBLIC_GA_ID=
```

No incluir `https://`, puertos ni barras en `DOMAIN`. Generar dos contraseñas distintas con OpenSSL: una para el propietario/migraciones y otra para el usuario limitado de la web. Se insertan en las URL internas sin necesidad de escape. No cambiarlas después de inicializar la base sin rotar también las contraseñas de sus usuarios dentro de PostgreSQL. La web usa balam_app sin permisos de administración ni modificación del esquema; solo la migración usa el propietario. No utilizar credenciales ni bases de Jaguar.

Los campos SMTP pueden quedarse vacíos mientras la agenda esté en modo de prueba. No subir `.env` a Git. El archivo `.env.production.example` contiene únicamente marcadores.

```bash
bash deploy/deploy.sh
```

El script valida los valores sin mostrarlos, etiqueta las imágenes con el commit, construye la aplicación, arranca la base, crea una copia, aplica las migraciones, espera a que la aplicación esté saludable y arranca Caddy. Finalmente consulta la salud por HTTPS. Caddy solicita y renueva el certificado y redirige HTTP a HTTPS. [Documentación de HTTPS automático](https://caddyserver.com/docs/automatic-https).

La creación inicial del certificado puede tardar unos segundos. Si falla, revisar DNS, firewall y los registros de Caddy; no eliminar sus volúmenes para reintentar.

```bash
docker compose ps -a
docker compose logs --tail=100 app migrate caddy
curl --fail https://tu-dominio-real.com/api/health
```

Respuesta esperada en esta etapa:

```json
{"status":"ok","bookingMode":"demo"}
```

`/api/health` consulta PostgreSQL cuando hay una conexión configurada. Devuelve 503 si la base no responde y no revela credenciales, errores internos ni datos de clientes. Un contenedor no saludable debe investigarse; la comprobación de salud por sí sola no reinicia contenedores bloqueados. Los procesos que terminan se reinician con `unless-stopped`.

## Actualizar la web

```bash
git pull --ff-only
bash deploy/deploy.sh
```

El script crea una copia antes de aplicar cambios de esquema. No descarga código ni modifica `.env` automáticamente. `APP_VERSION` utiliza el commit actual; desplegar desde un checkout limpio. Un cambio de dominio necesita reconstruir la imagen porque los metadatos se generan durante la compilación.

Una migración fallida detiene el script y evita sustituir la aplicación. El contenedor anterior puede seguir atendiendo si el esquema continúa siendo compatible. Esta instalación de una sola instancia puede tener una interrupción breve durante la sustitución del contenedor o del proxy; no es un despliegue sin interrupciones.

Las etiquetas de Node, PostgreSQL y Caddy fijan su versión principal y reciben parches al reconstruir o hacer `pull`. Revisar y aplicar actualizaciones periódicamente. No actualizar PostgreSQL a otra versión principal sin su procedimiento de actualización.

## Copias y recuperación

```bash
bash deploy/backup.sh
```

Genera `backups/balam-<fecha>-<pid>.dump` en formato de PostgreSQL, con permisos restrictivos. Los fallos no dejan una copia parcial con nombre definitivo. El volcado es consistente mientras la base está en uso. No contiene archivos de certificados, `.env` ni recursos web.

Programar el script desde cron o un temporizador de systemd usando la ruta real del repositorio. Copiar los volcados **cifrados a un destino externo** y conservar también `.env` de forma segura. La carpeta local no protege frente a pérdida de la VPS. No hay borrado automático: definir retención, borrado y control de espacio según la política aprobada del negocio. Las copias deben ser accesibles solo a sus responsables.

Primero comprobar que un volcado es legible:

```bash
docker compose exec -T db pg_restore --list < backups/archivo.dump
```

La siguiente restauración **reemplaza las tablas incluidas en el volcado**. Utilizar el archivo elegido y una versión de aplicación compatible; detener la atención, crear una copia de la situación actual y restaurar:

```bash
docker compose stop caddy app
bash deploy/backup.sh
docker compose exec -T db pg_restore -U balam -d balam --clean --if-exists --no-owner --no-privileges --exit-on-error < backups/archivo.dump
docker compose exec -T db psql -U balam -d balam -v ON_ERROR_STOP=1 < prisma/app-permissions.sql
export APP_VERSION=commit-compatible-que-ya-tengas-construido
docker compose up -d --no-build --no-deps --wait app
docker compose up -d --no-deps caddy
```

Una reversión del código puede hacerse con la etiqueta anterior y `--no-build --no-deps`, siempre que el esquema sea compatible. Las migraciones no se revierten automáticamente. Conservar las imágenes de versiones que puedas necesitar para volver atrás.

No usar `docker compose down --volumes` en producción: elimina los datos persistentes, incluidos base y certificados. Esa orden aparece únicamente en la limpieza del entorno desechable de CI.

## Migraciones

La migración inicial `20261217000000_initial` crea el esquema en una base **vacía**. El despliegue utiliza `prisma migrate deploy`, nunca `db push`, y no ejecuta semillas. [Migraciones en producción, Prisma v6](https://www.prisma.io/docs/orm/v6/prisma-client/deployment/deploy-database-changes-with-prisma-migrate).

Si ya existe una base creada con `db push`, comparar su esquema y datos antes de migrarla y preparar un baseline. No marcar la migración como aplicada a ciegas. [Baseline de una base existente](https://www.prisma.io/docs/orm/v6/prisma-migrate/workflows/baselining).

## Activar reservas reales más adelante

1. Completar y aprobar `src/lib/booking-settings.json`: profesionales, categorías activas, horarios y duración de los 57 servicios disponibles.
2. Completar y revisar `src/lib/legal-settings.json` y los documentos públicos: responsable, proveedores, conservación, derechos y condiciones del negocio. Las aprobaciones son controles operativos, no una certificación jurídica.
3. Configurar SMTP real, remitente autorizado y sus credenciales. El correo requiere TLS. Comprobar entrega y SPF/DKIM/DMARC según el proveedor contratado.
4. Definir `BOOKINGS_ENABLED=true` y ejecutar de nuevo el despliegue. El proceso rechaza el arranque si se pide activar la agenda con configuración incompleta.
5. Antes de abrirla al público, comprobar en un entorno propio de ensayo: disponibilidad, dos solicitudes concurrentes sobre una misma hora, reintento sin duplicados, persistencia tras reinicio y recepción de correo. Después realizar una reserva controlada con los proveedores definitivos.

La agenda real admite diez intentos por IP cada diez minutos, en memoria y para una única instancia. Los encabezados de IP los establece Caddy y la aplicación no publica un puerto externo. Si se añade un CDN u otro proxy, revisar esa cadena de confianza. Para varias instancias se necesita un limitador compartido y coordinación del despliegue.

La web no incluye panel de administración, pagos ni cancelación automática; la operación de esos procesos debe definirse antes de activar la agenda. Las fotos de referencia y los datos legales pendientes deben revisarse con el negocio antes de presentarla como web comercial definitiva.

## Pruebas disponibles

```bash
pnpm test
NEXT_PUBLIC_SITE_URL=https://tu-dominio-real.com pnpm build
pnpm typecheck
```

Para comprobar Docker localmente sin publicar certificados, usar un archivo `.env` de ensayo con dominio `ci.balam.test`, dos contraseñas hexadecimales aleatorias distintas y `BOOKINGS_ENABLED=false`:

```bash
docker compose build app migrate
docker compose -f compose.yaml -f deploy/compose.smoke.yaml up -d --wait app
node deploy/smoke.mjs
```

El override publica **solo en 127.0.0.1:3101** y no se utiliza en la VPS pública. GitHub Actions construye el contenedor Linux, valida Caddy, aplica dos veces la migración, comprueba la web con PostgreSQL y restaura un volcado en una base desechable. El workflow se ejecutará cuando estos archivos lleguen a GitHub; prepararlo no equivale a haberlo ejecutado.

## Archivos y decisiones

- `Dockerfile`: construcción multietapa y servidor `standalone` sin usuario root.
- `compose.yaml`: persistencia, redes separadas, salud, reinicio y límites de memoria/logs.
- `deploy/Caddyfile`: HTTPS, compresión y límite de cuerpo para reservas; no activa registros de acceso completos.
- `src/instrumentation.ts`: comprobación del entorno de producción al iniciar.
- `deploy/start-production.cjs`: ejecuta esa misma comprobación antes de abrir el puerto de la aplicación.
- `prisma/app-permissions.sql`: acceso de la web exclusivamente a los datos de citas; se aplica después de migrar o restaurar.
- `.dockerignore`: excluye secretos, repositorio, informes y dependencias locales de la imagen.
- Los logs operativos rotan por tamaño; establecer además su conservación con el proveedor definitivo.

La aplicación utiliza CSP y otras cabeceras, pero `script-src 'unsafe-inline'` se conserva por compatibilidad con el renderizado actual de Next.js. No se afirma haber realizado una auditoría de penetración. Las fuentes y recursos públicos se sirven desde BALAM. [Guía de autoalojamiento de Next.js](https://nextjs.org/docs/app/guides/self-hosting).

## Comprobaciones de publicación y Google Analytics

La [lista de producción](PRODUCCION-CHECKLIST.md) documenta SEO, cookies, analítica, validación y móvil. Los valores NEXT_PUBLIC_GA_ID y SITE_INDEXING_ENABLED se fijan durante la construcción: reconstruir la imagen al cambiarlos. Mantenerlos vacíos/false durante la preparación.
