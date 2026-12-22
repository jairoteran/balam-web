"use client";
import { useEffect, useRef, useState } from "react";
import type { BookingCatalog } from "@/lib/booking-config";
import { AnimatedStepProgress, AnimatedBookingStep } from "./animated-booking";
import { matchesService } from "./service-search";
import { BookingCalendar, fullDate } from "./booking-calendar";
import b from "./booking.module.css";
import { PRIVACY_NOTICE_VERSION } from "@/lib/legal-version";

export function BookingDialog({ open, initialService, onDismiss }: { open: boolean; initialService: string; onDismiss(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timeout = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden"; element.showModal();
    const viewport = window.visualViewport;
    let frame = 0;
    const position = () => {
      const height = viewport?.height || innerHeight;
      element.style.setProperty("--booking-viewport-height", `${height}px`);
      element.style.setProperty("--booking-offset-top", `${viewport?.offsetTop || 0}px`);
      element.dataset.compact = String(height < 500);
    };
    const resize = () => {
      position(); cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (field instanceof HTMLInputElement && element.contains(field)) field.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    };
    position(); viewport?.addEventListener("resize", resize); viewport?.addEventListener("scroll", position); window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame); viewport?.removeEventListener("resize", resize); viewport?.removeEventListener("scroll", position); window.removeEventListener("resize", resize);
      if (timeout.current !== null) clearTimeout(timeout.current); timeout.current = null; element.close(); root.style.overflow = previous;
    };
  }, [open]);
  function close() {
    if (busy || timeout.current !== null) return;
    const finish = () => { dialog.current?.close(); timeout.current = null; setClosing(false); onDismiss(); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else { setClosing(true); timeout.current = window.setTimeout(finish, 180); }
  }
  return <dialog ref={dialog} className={b.dialog} data-closing={closing} aria-labelledby="booking-dialog-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }} onKeyDown={event => {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled):not([tabindex="-1"]), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]')).filter(el => el.getClientRects().length > 0);
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }}>
    {open && <div className={b.window}>
      <header className={b.header}><div><p>BALAM Beauty & Aesthetics</p><h2 id="booking-dialog-title">Prepara tu cita.</h2></div><button type="button" autoFocus disabled={busy} onClick={close}>Cerrar</button></header>
      <BookingForm initialService={initialService} onBusy={setBusy} />
    </div>}
  </dialog>;
}

function BookingForm({ initialService, onBusy }: { initialService: string; onBusy(busy: boolean): void }) {
  const [catalog, setCatalog] = useState<BookingCatalog | null>(null);
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [website, setWebsite] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [availability, setAvailability] = useState<{ key: string; slots: string[]; error?: string } | null>(null);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "" });
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(false);
  const [result, setResult] = useState<{ demo: boolean; id?: string; emailSent?: boolean } | null>(null);
  const requestId = useRef("");
  const title = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const chosen = catalog?.services.find(s => s.id === serviceId);
  const professional = catalog?.professionals.find(p => p.id === professionalId);
  const slotKey = [serviceId, professionalId, date, retry].join("|");
  const slotLoading = !!date && availability?.key !== slotKey;
  const slots = availability?.key === slotKey ? availability.slots : [];
  const slotError = availability?.key === slotKey ? availability.error : undefined;

  useEffect(() => {
    if (result) success.current?.focus({ preventScroll: true });
  }, [result]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog", { signal: controller.signal, cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error("No pudimos cargar la agenda. Vuelve a intentarlo.");
      const data: BookingCatalog = await response.json();
      setCatalog(data);
      const selected = data.services.find(s => s.name === initialService);
      if (selected) { setServiceId(selected.id); setCategory(selected.category); setStep(1); }
      setError("");
    }).catch(e => { if (e.name !== "AbortError") setError(e.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [initialService]);

  useEffect(() => {
    if (!date || !serviceId || !professionalId) return;
    const controller = new AbortController();
    fetch(`/api/availability?${new URLSearchParams({ date, service: serviceId, professional: professionalId })}`, { signal: controller.signal, cache: "no-store" }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudieron consultar los horarios.");
      if (data.demo !== catalog?.demo) throw new Error("La agenda cambió de modo. Cierra y vuelve a abrir para actualizarla.");
      if (!controller.signal.aborted) setAvailability({ key: slotKey, slots: data.slots });
    }).catch(e => { if (e.name !== "AbortError") setAvailability({ key: slotKey, slots: [], error: e.message }); });
    return () => controller.abort();
  }, [date, serviceId, professionalId, slotKey, catalog?.demo]);

  function go(next: number) {
    setStep(next); setError("");
    requestAnimationFrame(() => { content.current?.scrollTo({ top: 0 }); title.current?.focus({ preventScroll: true }); });
  }
  function selectService(id: string) {
    if (id !== serviceId) { setProfessionalId(""); setTime(""); setAvailability(null); requestId.current = ""; }
    setServiceId(id);
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (website) { setError("No pudimos validar el formulario. Vuelve a intentarlo."); return; }
    if (!catalog || !chosen || !professional || !date || !time || !privacyAcknowledged || saving) return;
    if (catalog.demo) { setResult({ demo: true }); content.current?.scrollTo({ top: 0 }); return; }
    setSaving(true); onBusy(true); setError("");
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: requestId.current, serviceId, professionalId, date, time, ...customer, website, privacyAcknowledged, privacyNoticeVersion: PRIVACY_NOTICE_VERSION }) });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 409) { setTime(""); setRetry(value => value + 1); requestId.current = ""; go(2); }
        throw new Error(data.error || "No se pudo guardar la cita.");
      }
      setResult(data); content.current?.scrollTo({ top: 0 });
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo guardar la cita. Inténtalo de nuevo."); }
    finally { setSaving(false); onBusy(false); }
  }
  const categories = catalog ? [...new Map(catalog.services.map(s => [s.category, s.categoryName])).entries()] : [];
  const visible = catalog?.services.filter(s => (!category || category === s.category) && matchesService(s, s.category, search)) || [];
  const names = ["Servicio", "Profesional", "Fecha y hora", "Tus datos"];
  const canContinue = !!catalog && !loading && (step === 0 ? !!chosen : step === 1 ? !!professional : !!date && !!time && !slotLoading && slots.includes(time));
  return <div className={b.layout}>
    <div className={b.formArea}>
      <AnimatedStepProgress names={names} active={step} complete={!!result} />
      <div className={b.content} ref={content}>
        {chosen && !result && <div className={b.compactSummary}><strong>{chosen.name}</strong><span>{chosen.duration} min{catalog?.demo ? " de muestra" : ""}</span></div>}
        {catalog?.demo && <p className={b.demo}>Modo de prueba · Profesionales, duraciones y horarios de muestra. No se guardan ni se confirman citas.</p>}
        {loading ? <p role="status">Preparando la agenda…</p> : result ? <div ref={success} className={b.success} role="status" tabIndex={-1}>
          <p>{result.demo ? "Recorrido completado" : "Te esperamos en BALAM"}</p><h3>{result.demo ? "Así de fácil será tu próxima cita." : "Tu cita está reservada."}</h3>
          <p>{chosen?.name}<br />{date && fullDate(date)} · {time}<br />{professional?.name}</p>
          <p>{result.demo ? "Esto es una demostración. No se ha reservado un horario ni enviado tus datos." : result.emailSent ? "Enviamos los detalles a tu correo electrónico." : "Tu cita está guardada. El correo no pudo enviarse; conserva la referencia y los detalles."}</p>
          {result.id && <p>Referencia: {result.id}</p>}<p><a href="/gracias">Información para tu visita</a></p>
          <button type="button" className={b.primary} onClick={() => { setResult(null); setServiceId(""); setProfessionalId(""); setDate(""); setTime(""); setCustomer({ name: "", phone: "", email: "" }); setPrivacyAcknowledged(false); setCategory(""); setSearch(""); setAvailability(null); requestId.current = ""; go(0); }}>{result.demo ? "Probar otra cita" : "Reservar otra cita"}</button>
        </div> : <>
          <AnimatedBookingStep key={step} step={step} className={b.step}>
            <p className={b.stepLabel}>Paso {step + 1} de 4</p><h3 ref={title} tabIndex={-1}>{["¿Qué te gustaría reservar?", "Elige quién te acompaña.", "Encuentra tu momento.", "Revisa y completa tu cita."][step]}</h3>
            {step === 0 && <>
              <div className={b.filters}><label>Especialidad<select value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas las especialidades</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label><label>Buscar servicio<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Por ejemplo, limpieza facial" maxLength={100} /></label></div>
              <div className={b.options}>{visible.map(service => <button type="button" key={service.id} aria-pressed={serviceId === service.id} onClick={() => selectService(service.id)}><span><strong>{service.name}</strong><small>{service.categoryName} · {service.duration} min{catalog?.demo ? " de muestra" : ""}</small></span><span>{serviceId === service.id ? "Elegido" : "Elegir"}</span></button>)}</div>{!visible.length && <p>No encontramos ese servicio. Prueba con otro nombre o especialidad.</p>}
            </>}
            {step === 1 && <><p className={b.muted}>Disponibles para {chosen?.name.toLocaleLowerCase("es")}.</p><div className={b.options}>{catalog?.professionals.filter(p => p.categories.includes(chosen?.category || "")).map(p => <button type="button" key={p.id} aria-pressed={professionalId === p.id} onClick={() => { if (p.id !== professionalId) { setTime(""); setAvailability(null); requestId.current = ""; } setProfessionalId(p.id); }}><span><strong>{p.name}</strong><small>{p.specialty}</small></span><span>{professionalId === p.id ? "Elegido" : "Elegir"}</span></button>)}</div></>}
            {step === 2 && catalog && <div className={b.dateTime}>
              <BookingCalendar value={date} minDate={catalog.today} schedule={catalog.schedule} onSelect={value => { if (value !== date) { setDate(value); setTime(""); setAvailability(null); requestId.current = ""; setError(""); } }} />
              <div className={b.times} aria-busy={slotLoading}><h4>Horarios{catalog.demo ? " de muestra" : " disponibles"}</h4><p className={b.muted}>Hora de Ecuador · America/Guayaquil</p>
                {slotLoading ? <p role="status">Consultando horarios…</p> : slotError ? <><p role="alert">{slotError}</p><button type="button" onClick={() => { setTime(""); setRetry(value => value + 1); }}>Reintentar consulta</button></> : !date ? <p>Selecciona un día en el calendario.</p> : slots.length ? <div className={b.timeGrid}>{slots.map(slot => <button type="button" key={slot} aria-pressed={time === slot} onClick={() => { setTime(slot); requestId.current = ""; }}>{slot}</button>)}</div> : <p>No hay horas disponibles. Prueba con otra fecha.</p>}
              </div>
            </div>}
            {step === 3 && <form id="balam-booking-form" onSubmit={submit}>
              <div className={b.botTrap} aria-hidden="true"><label>Deja este campo vacío<input name="website" autoComplete="off" tabIndex={-1} value={website} onChange={event => setWebsite(event.target.value)} /></label></div>
              <div className={b.review}><strong>{chosen?.name}</strong><span>{professional?.name}</span><span>{date && fullDate(date)} · {time}</span><span>{chosen?.duration} min{catalog?.demo ? " de muestra" : ""}</span><div className={b.reviewPrice}><span>Precio de referencia · USD</span><strong>{chosen?.priceLabel}</strong></div>{chosen?.name === "Hilos tensores para reposición facial" && <span>Referencia por unidad: $35 por hilo. Confirma la cantidad y el presupuesto con BALAM.</span>}{chosen?.name === "Hilos para redensificación cutánea" && <span>Referencia por unidad: $18 por hilo. Confirma la cantidad y el presupuesto con BALAM.</span>}<button type="button" onClick={() => go(2)}>Cambiar fecha y hora</button></div>
              {catalog?.demo && <p className={b.muted}>Usa datos ficticios para probar este paso. No se enviarán al servidor.</p>}
              <p className={b.privacyInfo}>Usaremos tus datos para gestionar la cita que solicitas. No se utilizan para campañas publicitarias. <a href="/privacidad" target="_blank" rel="noopener noreferrer">Consulta el aviso de privacidad</a> y las <a href="/condiciones" target="_blank" rel="noopener noreferrer">condiciones de reserva</a>. No incluyas información clínica en este formulario.</p>
              <div className={b.customerFields}><label>Nombre completo<input name="name" autoComplete="name" required minLength={2} maxLength={100} value={customer.name} onChange={event => setCustomer({ ...customer, name: event.target.value })} /></label><label>Teléfono<input name="phone" type="tel" autoComplete="tel" required pattern={String.raw`(?=(?:\D*\d){7})[+\d\s\(\)\-]{7,20}`} maxLength={20} value={customer.phone} onChange={event => setCustomer({ ...customer, phone: event.target.value })} /></label><label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={200} value={customer.email} onChange={event => setCustomer({ ...customer, email: event.target.value })} /></label></div>
              <label className={b.consent}><input type="checkbox" required checked={privacyAcknowledged} onChange={event => setPrivacyAcknowledged(event.target.checked)} />{catalog?.demo ? "Entiendo que es una prueba y que no se reservará una cita." : "He leído el aviso de privacidad y las condiciones de reserva, y solicito gestionar esta cita."}</label>
            </form>}
          </AnimatedBookingStep>
        </>}
        {error && <p className={b.error} role="alert">{error}{!catalog && <button type="button" onClick={() => location.reload()}>Recargar la página</button>}</p>}
      </div>
      {!result && <footer className={b.navigation}>{step > 0 ? <button type="button" disabled={saving} onClick={() => go(step - 1)}>Volver</button> : <span>Tu belleza. Tu esencia.</span>}{step < 3 ? <button key="continue" type="button" className={b.primary} disabled={!canContinue} onClick={event => { event.preventDefault(); go(step + 1); }}>Continuar</button> : <button key="confirm" type="submit" form="balam-booking-form" className={b.primary} disabled={saving || !privacyAcknowledged}>{saving ? "Guardando cita…" : catalog?.demo ? "Finalizar prueba" : "Confirmar mi cita"}</button>}</footer>}
    </div>
  </div>;
}
