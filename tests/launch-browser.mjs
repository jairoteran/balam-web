import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const base = process.env.BASE_URL || "http://127.0.0.1:3102";
const analytics = process.env.EXPECT_ANALYTICS === "true";
const indexing = process.env.SITE_INDEXING_ENABLED === "true";
let server;
let browser;
const report = { pages: [], brokenLinks: [], contrastIssues: [], analytics: analytics ? "mocked" : "disabled" };
try {
  if (process.env.START_STANDALONE === "true") {
    fs.cpSync("public", ".next/standalone/public", { recursive: true });
    fs.cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
    fs.copyFileSync("deploy/start-production.cjs", ".next/standalone/start-production.cjs");
    server = spawn(process.execPath, [".next/standalone/start-production.cjs"], { windowsHide: true, env: { ...process.env, HOSTNAME: "127.0.0.1", PORT: new URL(base).port || "3102", BOOKINGS_ENABLED: "false", DATABASE_URL: "" }, stdio: ["ignore", "pipe", "pipe"] });
    server.stderr.on("data", data => process.stderr.write(data));
    let started = false;
    for (let retry = 0; retry < 60; retry++) {
      try { if ((await fetch(`${base}/api/health`)).ok) { started = true; break; } } catch { /* Wait for startup. */ }
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    assert.ok(started, "Production server did not become ready");
  }
  browser = await chromium.launch({ headless: true, ...(process.env.PW_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PW_CHROMIUM_EXECUTABLE_PATH } : {}) });
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const external = [];
  // Google is mocked. This suite never sends visitor/test data to a real analytics account.
  await context.route(/^https:\/\//, async route => {
    external.push(route.request().url());
    if (route.request().url().startsWith("https://www.googletagmanager.com/gtag/js"))
      return route.fulfill({ contentType: "text/javascript", body: 'window.__balamMockAnalyticsLoaded=true;document.cookie="_ga=mock;Path=/";' });
    return route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const catalog = await (await fetch(`${base}/api/catalog`)).json();
  const paths = ["/", "/servicios", ...new Set(catalog.services.map(service => `/servicios/${service.category}`)), "/novias", "/contacto", "/privacidad", "/cookies", "/condiciones", "/aviso-legal", "/accesibilidad", "/gracias"];
  const links = new Set();
  const titles = new Set();
  for (const path of paths) {
    const response = await page.goto(base + path);
    assert.equal(response.status(), 200, path);
    const title = await page.title();
    assert.ok(!titles.has(title), `Repeated title: ${title}`); titles.add(title);
    assert.ok(await page.locator('meta[name="description"]').getAttribute("content"));
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).pathname, path);
    assert.ok(await page.locator('meta[property="og:image"]').getAttribute("content"));
    assert.equal(await page.locator("main h1").count(), 1);
    assert.equal(await page.locator("img:not([alt])").count(), 0);
    for (const img of await page.locator("main img").all()) await img.evaluate(async image => { image.loading = "eager"; await image.decode(); });
    for (const href of await page.locator('a[href^="/"]').evaluateAll(elements => elements.map(element => element.getAttribute("href")))) links.add(new URL(href, base).pathname);
    const contrastIssues = await page.evaluate(() => {
      const channels = value => (value.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
      const luminance = values => values.map(value => { value /= 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; }).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
      const issues = [];
      for (const element of document.querySelectorAll("h1,h2,h3,p,a,button,span,small,label,em,strong,dt,dd")) {
        if (!element.getClientRects().length || element.closest('[aria-hidden="true"],:disabled') || ![...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())) continue;
        const style = getComputedStyle(element);
        let ancestor = element, background;
        while (ancestor) { const color = getComputedStyle(ancestor).backgroundColor; if (color !== "transparent" && color !== "rgba(0, 0, 0, 0)") { background = color; break; } ancestor = ancestor.parentElement; }
        if (!background) continue;
        const a = luminance(channels(style.color)), b = luminance(channels(background));
        const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
        const threshold = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
        if (ratio + .01 < threshold) issues.push({ text: element.textContent.trim().slice(0, 70), ratio: Number(ratio.toFixed(2)), threshold });
      }
      return issues;
    });
    report.contrastIssues.push(...contrastIssues.map(issue => ({ path, ...issue })));
    report.pages.push({ path, title });
  }
  assert.equal(external.length, 0, "Third-party request before consent");
  for (const path of links) {
    const response = await fetch(base + path);
    if (response.status >= 400) report.brokenLinks.push({ path, status: response.status });
  }
  assert.deepEqual(report.brokenLinks, []);
  const missing = await page.goto(`${base}/pagina-inexistente-de-prueba`);
  assert.equal(missing.status(), 404);
  await page.getByRole("heading", { name: "No encontramos esta página." }).waitFor();
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.ok(robots.includes(indexing ? "Disallow: /api/" : "Disallow: /"));
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, indexing ? 4 + new Set(catalog.services.map(service => service.category)).size : 0);
  assert.ok(!sitemap.includes("/servicios/unas") && !sitemap.includes("/gracias"));
  const og = await fetch(`${base}/opengraph-image`); assert.equal(og.status, 200);
  const png = Buffer.from(await og.arrayBuffer()); assert.equal(png.readUInt32BE(16), 1200); assert.equal(png.readUInt32BE(20), 630);
  for (const file of ["/favicon.ico", "/icons/icon-32.png", "/icons/apple-touch-icon.png", "/icons/icon-192.png", "/icons/icon-512.png", "/manifest.webmanifest"]) assert.equal((await fetch(base + file)).status, 200, file);

  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 }); await page.goto(base);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow at ${width}`);
    const cta = page.locator("header").getByRole("button", { name: "Reservar mi cita", exact: true });
    assert.ok((await cta.boundingBox()).y < 844);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    assert.ok((await cta.boundingBox()).y < 150, "Mobile/desktop CTA must remain visible while scrolling");
  }
  if (analytics) {
    await page.goto(`${base}/servicios?buscar=persona%40example.com`);
    await page.getByRole("button", { name: "Rechazar analítica", exact: true }).click();
    await page.waitForTimeout(200); assert.equal(external.length, 0);
    await page.getByRole("button", { name: "Preferencias de privacidad", exact: true }).click();
    await page.getByRole("button", { name: "Aceptar analítica", exact: true }).click();
    await page.waitForFunction(() => window.__balamMockAnalyticsLoaded);
    await page.waitForFunction(() => window.dataLayer?.some(entry => entry[0] === "event" && entry[1] === "page_view"));
    const events = await page.evaluate(() => window.dataLayer.map(entry => Array.from(entry)));
    const views = events.filter(entry => entry[0] === "event" && entry[1] === "page_view");
    assert.ok(views.every(entry => !JSON.stringify(entry).includes("persona") && !entry[2].page_location.includes("?")));
    const config = events.find(entry => entry[0] === "config")[2];
    assert.equal(config.send_page_view, false); assert.equal(config.allow_google_signals, false);
    assert.equal(external.length, 1, "Only the consented, mocked Google library should have loaded");
    await page.getByRole("button", { name: "Preferencias de privacidad", exact: true }).click();
    await page.getByRole("button", { name: "Rechazar analítica", exact: true }).click();
    await page.waitForFunction(() => document.cookie.includes("balam_analytics_v1=denied"));
    await page.waitForTimeout(300); assert.equal(external.length, 1, "No further Google requests after revocation");
    assert.ok(!(await context.cookies()).some(cookie => cookie.name === "_ga"));
    const privateContext = await browser.newContext();
    let privateRequests = 0;
    await privateContext.route(/^https:\/\//, route => { privateRequests++; return route.abort(); });
    await privateContext.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { get: () => true }));
    await privateContext.addCookies([{ name: "balam_analytics_v1", value: "granted", url: base }]);
    const privatePage = await privateContext.newPage(); await privatePage.goto(base);
    await privatePage.getByRole("button", { name: "Preferencias de privacidad" }).click();
    assert.equal(await privatePage.getByRole("button", { name: "Aceptar analítica" }).isDisabled(), true);
    assert.equal(privateRequests, 0); await privateContext.close();
  } else assert.equal(await page.getByRole("button", { name: "Preferencias de privacidad" }).count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/servicios");
  const specialties = page.getByRole("navigation", { name: "Especialidades de belleza" });
  const results = page.locator("#balam-catalog-results");
  assert.equal(await specialties.getByRole("link").count(), 6);
  await specialties.getByRole("link", { name: "Cuidado facial" }).click();
  await results.getByRole("heading", { name: "Limpieza facial profunda" }).waitFor();
  await results.getByRole("button", { name: "Siguiente" }).click();
  await results.getByRole("heading", { name: "Depilación facial" }).waitFor();
  await page.reload();
  await results.getByRole("heading", { name: "Depilación facial" }).waitFor();
  await page.goBack();
  await results.getByRole("heading", { name: "Limpieza facial profunda" }).waitFor();
  const finder = page.getByRole("searchbox", { name: "Buscar servicio" });
  await finder.fill("zzzinexistente");
  await results.getByText("No encontramos ese servicio").waitFor();
  await finder.fill("toxina botulinica");
  await finder.press("Enter");
  await page.waitForURL(/buscar=/);
  assert.equal(await results.locator("li").count(), 2);
  assert.ok(!(await results.innerText()).includes("$"));
  await results.getByRole("button", { name: "Elegir Botox · full face" }).click();
  const bookingDialog = page.getByRole("dialog");
  await bookingDialog.getByText("Disponibles para botox · full face.", { exact: true }).waitFor();
  await bookingDialog.getByRole("button", { name: "Cerrar" }).click();
  await results.getByRole("button", { name: "Borrar búsqueda" }).click();
  await results.getByRole("heading", { name: "Limpieza facial profunda" }).waitFor();
  await results.getByRole("link", { name: /Ver todos/ }).click();
  await results.getByText(catalog.services.length + " servicios", { exact: true }).waitFor();
  await page.goto(base);
  await page.locator("header").getByRole("button", { name: "Reservar mi cita", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Prepara tu cita.", exact: true });
  await dialog.getByRole("combobox", { name: "Especialidad", exact: true }).selectOption("faciales");
  await dialog.getByPlaceholder("Por ejemplo, limpieza facial").fill("Limpieza facial profunda");
  await dialog.getByRole("button").filter({ hasText: /^Limpieza facial profunda/ }).click();
  await dialog.getByRole("button", { name: "Continuar", exact: true }).click();
  await dialog.getByRole("button").filter({ hasText: /^Especialista en cuidado/ }).click();
  await dialog.getByRole("button", { name: "Continuar", exact: true }).click();
  let date = catalog.today;
  do { const next = new Date(date + "T12:00:00Z"); next.setUTCDate(next.getUTCDate() + 1); date = next.toISOString().slice(0, 10); } while (!catalog.schedule.days.includes(new Date(date + "T12:00:00Z").getUTCDay()));
  if (!(await dialog.locator(`[data-date="${date}"]`).count())) await dialog.getByRole("button", { name: "Mes siguiente", exact: true }).click();
  await dialog.locator(`[data-date="${date}"]`).click();
  await dialog.getByRole("button", { name: "10:00", exact: true }).click();
  await dialog.getByRole("button", { name: "Continuar", exact: true }).click();
  await dialog.getByLabel("Nombre completo", { exact: true }).fill("Persona ficticia");
  const phone = dialog.getByLabel("Teléfono", { exact: true });
  await phone.fill("-------"); assert.equal(await phone.evaluate(input => input.checkValidity()), false);
  await phone.fill("+593 999999999"); assert.equal(await phone.evaluate(input => input.checkValidity()), true);
  await dialog.getByLabel("Correo electrónico", { exact: true }).fill("prueba@example.com");
  await dialog.getByRole("checkbox").check();
  await dialog.locator('input[name="website"]').fill("https://spam.invalid", { force: true });
  await dialog.getByRole("button", { name: "Finalizar prueba", exact: true }).click();
  await dialog.getByRole("alert").filter({ hasText: "No pudimos validar" }).waitFor();
  await dialog.locator('input[name="website"]').fill("", { force: true });
  await dialog.getByRole("button", { name: "Finalizar prueba", exact: true }).click();
  await dialog.getByRole("heading", { name: "Así de fácil será tu próxima cita.", exact: true }).waitFor();
  await dialog.getByRole("link", { name: "Información para tu visita" }).click();
  await page.getByRole("heading", { name: "Gracias por elegir cuidarte." }).waitFor();
  assert.deepEqual(report.contrastIssues, [], "Text contrast findings require review");
  if (process.env.MEASURE_PERFORMANCE === "true") {
    const performanceContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await performanceContext.route(/^https:\/\//, route => route.abort());
    const measured = await performanceContext.newPage();
    const session = await performanceContext.newCDPSession(measured);
    await session.send("Network.enable"); await session.send("Network.setCacheDisabled", { cacheDisabled: true });
    await session.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8 });
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await measured.addInitScript(() => { new PerformanceObserver(list => { window.__lastLcp = list.getEntries().at(-1).startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); });
    await measured.goto(base); await measured.waitForTimeout(1500);
    report.performance = await measured.evaluate(() => ({ conditions: "Local production server; cold cache; 1.6 Mbps; 150ms latency; CPU x4; 390x844", ttfbMs: Math.round(performance.getEntriesByType("navigation")[0].responseStart), lcpMs: Math.round(window.__lastLcp || 0), transferKiB: Math.round(performance.getEntriesByType("resource").reduce((sum, entry) => sum + entry.transferSize, 0) / 1024) }));
    await performanceContext.close();
  }
  assert.deepEqual(errors, []);
  if (process.env.REVIEW_MOBILE === "true") {
    report.mobile = [];
    const mobile = await browser.newContext({ isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce" });
    await mobile.route(/^https:\/\//, route => route.abort());
    if (analytics) await mobile.addCookies([{ name: "balam_analytics_v1", value: "denied", url: base }]);
    const phonePage = await mobile.newPage();
    for (const [width, height] of [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [844, 390]]) {
      await phonePage.setViewportSize({ width, height });
      for (const path of ["/", "/servicios", "/servicios/faciales", "/novias", "/contacto", "/privacidad"]) {
        await phonePage.goto(base + path); await phonePage.evaluate(() => document.fonts.ready);
        assert.ok(await phonePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} overflow at ${width}x${height}`);
        const header = phonePage.locator("header").first();
        const brand = await header.getByRole("link", { name: "BALAM, inicio", exact: true }).boundingBox();
        const book = await header.getByRole("button", { name: "Reservar mi cita", exact: true }).boundingBox();
        assert.ok(brand.x + brand.width + 4 < book.x, "Brand and booking CTA must not collide");
        if (width <= 360) assert.ok(book.height <= 48, "Small-phone booking CTA must stay on one line");
        if (path === "/") assert.ok((await phonePage.getByRole("region", { name: "Servicios de BALAM" }).boundingBox()).height >= 220, "Landscape gallery must retain usable photo height");
        if (width === 390 || (path === "/" && [320, 844].includes(width))) {
          for (const img of await phonePage.locator("main img").all()) await img.evaluate(async image => { image.loading = "eager"; await image.decode(); });
          fs.mkdirSync("test-results/mobile", { recursive: true });
          await phonePage.screenshot({ path: `test-results/mobile/${width}-${path === "/" ? "inicio" : path.slice(1).replaceAll("/", "-")}.png`, fullPage: true });
        }
      }
      await phonePage.locator("header").getByRole("button", { name: "Reservar mi cita", exact: true }).click();
      const booking = phonePage.getByRole("dialog", { name: "Prepara tu cita.", exact: true });
      await booking.getByRole("combobox", { name: "Especialidad", exact: true }).waitFor();
      const box = await booking.boundingBox(); assert.ok(box.y >= 0 && box.y + box.height <= height + 1);
      assert.ok((await booking.getByRole("button", { name: "Cerrar", exact: true }).boundingBox()).y >= 0);
      assert.ok((await booking.getByRole("button", { name: "Continuar", exact: true }).boundingBox()).y + 44 <= height + 1);
      assert.ok(await booking.locator('[class*="booking_content"]').evaluate(element => element.clientHeight >= 80), "Short screens need scrollable content room");
      assert.ok(await booking.getByRole("combobox", { name: "Especialidad", exact: true }).evaluate(element => parseFloat(getComputedStyle(element).fontSize) >= 16));
      if (width === 390) await booking.screenshot({ path: "test-results/mobile/390-agenda.png" });
      await booking.getByRole("button", { name: "Cerrar", exact: true }).click();
      report.mobile.push({ width, height, result: "passed" });
    }
    await phonePage.setViewportSize({ width: 390, height: 844 }); await phonePage.goto(base + "/servicios/faciales");
    await phonePage.getByRole("button", { name: "Ver detalles de Limpieza facial profunda", exact: true }).click();
    const detail = phonePage.getByRole("dialog", { name: "Limpieza facial profunda", exact: true });
    assert.ok(!(await detail.innerText()).includes("$"));
    await detail.getByRole("button", { name: "Consultar disponibilidad", exact: true }).click();
    const shortBooking = phonePage.getByRole("dialog", { name: "Prepara tu cita.", exact: true });
    await shortBooking.getByText("Disponibles para limpieza facial profunda.", { exact: true }).waitFor();
    assert.equal(await phonePage.locator("dialog[open]").count(), 1);
    await shortBooking.getByRole("button", { name: "Volver", exact: true }).click();
    const search = shortBooking.getByPlaceholder("Por ejemplo, limpieza facial"); await search.focus();
    await phonePage.setViewportSize({ width: 390, height: 360 }); await phonePage.waitForTimeout(150);
    assert.equal(await shortBooking.getAttribute("data-compact"), "true");
    const field = await search.boundingBox(), nextButton = await shortBooking.getByRole("button", { name: "Continuar", exact: true }).boundingBox();
    assert.ok(field.y >= 0 && field.y + field.height <= nextButton.y, "Focused field must stay above the action bar in a short visual viewport");
    await phonePage.screenshot({ path: "test-results/mobile/390-short-viewport.png" });
    await phonePage.setViewportSize({ width: 390, height: 844 });
    await shortBooking.getByRole("button", { name: "Cerrar", exact: true }).click();
    await phonePage.waitForFunction(() => document.documentElement.style.overflow === "");
    await mobile.close();
  }
  fs.mkdirSync("test-results", { recursive: true });
  fs.writeFileSync("test-results/launch.json", JSON.stringify(report, null, 2));
  console.log(`Launch checks passed: ${report.pages.length} pages, metadata, links, 404, icons, sitemap, responsive CTA and ${analytics ? "consent-gated mocked GA4" : "disabled analytics"}.`);
} finally {
  await browser?.close();
  server?.kill();
}
