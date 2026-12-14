"use client";

import { useEffect, useRef, useState } from "react";
import { getServiceDescription } from "./service-descriptions";
import { priceLabel, type BalamService } from "./services";
import m from "./service-information.module.css";

type Props = {
  service: BalamService | null;
  categoryName: string;
  image: string;
  onDismiss(): void;
  onConsult(service: BalamService): void;
};

export function ServiceInformation({ service, categoryName, image, onDismiss, onConsult }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const timeout = useRef<number | null>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!service || !element) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (!element.open) element.showModal();
    if (scrollArea.current) scrollArea.current.scrollTop = 0;
    return () => {
      if (timeout.current !== null) window.clearTimeout(timeout.current);
      timeout.current = null;
      root.style.overflow = previousOverflow;
      if (element.open) element.close();
    };
  }, [service]);

  function close(consult = false) {
    if (timeout.current !== null || !service) return;
    const selected = service;
    const finish = () => {
      dialog.current?.close();
      timeout.current = null;
      setClosing(false);
      onDismiss();
      if (consult) onConsult(selected);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
    } else {
      setClosing(true);
      timeout.current = window.setTimeout(finish, 180);
    }
  }

  const info = service ? getServiceDescription(service.name) : null;
  return (
    <dialog
      ref={dialog}
      id="service-information-dialog"
      className={m.dialog}
      data-closing={closing}
      aria-labelledby="service-information-title"
      aria-describedby="service-information-summary"
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], summary, [tabindex="0"]'
        )).filter(element => element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      {service && info && (
        <div className={m.window}>
          <header className={m.header}>
            <p>{categoryName}</p>
            <button type="button" autoFocus onClick={() => close()}>Cerrar</button>
          </header>
          <div className={m.scroll} ref={scrollArea}>
            <div className={m.hero}>
              <div className={m.heroTitle}>
                <p>Tu momento BALAM</p>
                <h2 id="service-information-title">{service.name}</h2>
              </div>
              <div className={m.visual}>
                <img src={"/" + image + "-960.webp"} alt={"Imagen de inspiración de " + categoryName.toLocaleLowerCase("es")} width="960" height="1200" />
                <span>Imagen de inspiración</span>
              </div>
            </div>
            <div className={m.article}>
                {info.clinical && <p className={m.clinical}>Requiere valoración por un profesional habilitado</p>}
                <section className={m.introduction}>
                  <h3>Qué es</h3>
                  <p id="service-information-summary">{info.summary}</p>
                </section>
                <section className={m.process}>
                  <h3>{info.clinical ? "Cómo se plantea el procedimiento" : "Cómo se realiza"}</h3>
                  <ol>{info.steps.map(step => <li key={step}>{step}</li>)}</ol>
                </section>
                <section className={m.care}>
                  <div><h3>Antes de tu cita</h3><p>{info.before}</p></div>
                  <div><h3>Después del servicio</h3><p>{info.after}</p></div>
                </section>
                {info.note && <section className={m.note}><h3>Ten en cuenta</h3><p>{info.note}</p></section>}
            </div>
          </div>
          <footer className={m.footer}>
            <div className={m.priceBlock}>
              <span>Precio de referencia · USD</span>
              <strong className={m.price}>{priceLabel(service)}</strong>
            </div>
            <button type="button" onClick={() => close(true)}>Consultar disponibilidad</button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
