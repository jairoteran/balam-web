let raw = "";
for await (const chunk of process.stdin) raw += chunk;
try {
  const config = JSON.parse(raw);
  const domain = config.services.caddy.environment.DOMAIN;
  const email = config.services.caddy.environment.ACME_EMAIL;
  const password = config.services.db.environment.POSTGRES_PASSWORD;
  const appPassword = config.services.db.environment.APP_DATABASE_PASSWORD;
  if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain) || /(^|\.)(example\.(com|org|net)|test|invalid|localhost)$/.test(domain))
    throw new Error("Sustituye DOMAIN por el dominio real, en minúsculas, sin protocolo, puerto ni ruta.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.endsWith("@example.com"))
    throw new Error("Configura el correo real de ACME_EMAIL para gestionar los certificados.");
  if (!/^[a-f0-9]{64}$/.test(password)) throw new Error("POSTGRES_PASSWORD debe contener 64 caracteres hexadecimales aleatorios (openssl rand -hex 32).");
  if (!/^[a-f0-9]{64}$/.test(appPassword) || appPassword === password) throw new Error("APP_DATABASE_PASSWORD debe ser otra contraseña aleatoria hexadecimal de 64 caracteres.");
  if (config.services.app.environment.NEXT_PUBLIC_SITE_URL !== `https://${domain}`)
    throw new Error("El origen público no coincide con DOMAIN.");
  console.log(process.argv.includes("--domain") ? domain : "Configuración de despliegue válida.");
} catch (error) {
  // Do not print configuration input: it contains passwords.
  console.error(error instanceof SyntaxError ? "No se pudo leer la configuración de Docker Compose." : error.message);
  process.exitCode = 1;
}
