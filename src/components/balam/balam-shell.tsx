"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { categories, priceLabel } from "./services";
import s from "./balam.module.css";

declare global {
  interface Window {
    balamExperience?: {
      mount(root: HTMLElement): Promise<unknown>;
      unmount(root: HTMLElement): void;
    };
  }
}

const BookingContext = createContext<{
  prepare(service?: string): void;
} | null>(null);
const contact: { whatsapp: string | null } = { whatsapp: null };

export function useBalamBooking() {
  const value = useContext(BookingContext);
  if (!value) throw new Error("Balam booking requires BalamShell");
  return value;
}

export function BalamShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [service, setService] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const message = `Hola, BALAM.${name.trim() ? ` Soy ${name.trim()}.` : ""} Me gustaría consultar disponibilidad para ${service || "un servicio de belleza"}${date ? ` el ${date.split("-").reverse().join("/")}` : ""}. ¿Me ayudan a coordinar una cita?`;

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.type;
    root.dataset.type = "place";
    return () => {
      if (previous) root.dataset.type = previous;
      else delete root.dataset.type;
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    dialog.current?.close();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || dialog.current?.open) return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [menuOpen]);

  function closeNavigation() {
    setMenuOpen(false);
  }
  function prepare(selected = "") {
    setService(selected);
    setCopied(false);
    setCopyError(false);
    closeNavigation();
    dialog.current?.showModal();
  }
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
      messageRef.current?.focus();
      messageRef.current?.select();
    }
  }

  return (
    <BookingContext.Provider value={{ prepare }}>
      <div className={s.page + (isHome ? "" : " " + s.innerPage)}>
        <Link className={s.skip} href="#contenido-balam">
          Saltar al contenido
        </Link>
        <header ref={header} className={s.header}>
          <Link
            href="/"
            className={s.brand}
            aria-label="BALAM, inicio"
            onClick={closeNavigation}
          >
            <img
              src="/wordmark.png"
              alt="BALAM Beauty & Aesthetics"
              width="496"
              height="142"
            />
          </Link>
          <nav
            className={s.nav + " " + (menuOpen ? s.open : "")}
            id="balam-navigation"
            aria-label="Navegación principal"
          >
            {[
              { href: "/", label: "Inicio" },
              { href: "/#experiencia", label: "Experiencia" },
              { href: "/servicios", label: "Servicios" },
              { href: "/novias", label: "Novias" },
              { href: "/esencia", label: "Esencia" },
              { href: "/contacto", label: "Contacto" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={
                  pathname === item.href ||
                  (item.href === "/servicios" &&
                    pathname.startsWith("/servicios/"))
                    ? "page"
                    : undefined
                }
                onClick={closeNavigation}
              >
                {item.label}
              </Link>
            ))}
            <button
              className={s.navCta + " " + s.mobileCta}
              onClick={() => prepare()}
            >
              Preparar mi cita
            </button>
          </nav>
          <button
            className={s.navCta + " " + s.headerCta}
            onClick={() => prepare()}
          >
            Preparar mi cita
          </button>
          <button
            ref={menuButton}
            className={s.menuButton}
            aria-expanded={menuOpen}
            aria-controls="balam-navigation"
            onClick={() => {
              setMenuOpen(!menuOpen);
            }}
          >
            {menuOpen ? "Cerrar" : "Menú"}
          </button>
        </header>
        {children}
        <footer className={s.footer} id="contacto">
          <div className={s.wrap}>
            <div className={s.footerTop}>
              <img
                src="/mark.png"
                className={s.footerMark}
                width="70"
                height="115"
                alt=""
              />
              <p className={s.eyebrow}>Un momento. Todo tuyo.</p>
              <h2>
                Tu próxima cita
                <br />
                <em>empieza contigo.</em>
              </h2>
              <button className={s.button} onClick={() => prepare()}>
                Preparar mi cita
              </button>
            </div>
            <div className={s.footerInfo}>
              <Link
                className={s.brand}
                href="/"
                aria-label="BALAM, volver al inicio"
              >
                <img
                  src="/wordmark.png"
                  width="496"
                  height="142"
                  alt="BALAM Beauty & Aesthetics"
                />
              </Link>
              <p>Ficoa · Ambato, Ecuador</p>
              <Link href="/servicios">Servicios y precios</Link>
              <Link href="/novias">Novias BALAM</Link>
            </div>
            <div className={s.legal}>
              <span>
                © {new Date().getFullYear()} BALAM Beauty & Aesthetics
              </span>
              <Link href="/credits.html">
                Fotografía de referencia · Pexels
              </Link>
            </div>
          </div>
        </footer>

        <dialog
          ref={dialog}
          className={s.dialog}
          aria-labelledby="balam-dialog-title"
          aria-describedby="balam-dialog-description"
          onClose={() => {
            setCopied(false);
            setCopyError(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div className={s.dialogInner}>
            <button
              className={s.closeDialog}
              aria-label="Cerrar solicitud"
              onClick={() => dialog.current?.close()}
            >
              Cerrar
            </button>
            <p className={s.eyebrow}>Tu momento BALAM</p>
            <h2 id="balam-dialog-title">Prepara tu visita.</h2>
            <p id="balam-dialog-description" className={s.dialogIntro}>
              Elige tu servicio y prepara un mensaje para coordinar
              disponibilidad.
            </p>
            <label htmlFor="balam-service">Servicio</label>
            <select
              autoFocus
              id="balam-service"
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                setCopied(false);
              }}
            >
              <option value="">Quiero asesoría para elegir</option>
              {categories.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {c.services.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} · {priceLabel(item)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className={s.formRow}>
              <div>
                <label htmlFor="balam-name">Tu nombre (opcional)</label>
                <input
                  id="balam-name"
                  autoComplete="given-name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setCopied(false);
                  }}
                />
              </div>
              <div>
                <label htmlFor="balam-date">Fecha deseada (opcional)</label>
                <input
                  id="balam-date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setCopied(false);
                  }}
                />
              </div>
            </div>
            <label htmlFor="balam-message">Tu mensaje</label>
            <textarea
              id="balam-message"
              ref={messageRef}
              value={message}
              readOnly
              rows={4}
            />
            <p className={s.contactNotice}>
              {contact.whatsapp
                ? "La cita se confirma al recibir respuesta de BALAM."
                : "El contacto de reservas estará disponible próximamente. Puedes copiar tu mensaje; no se envía ni se confirma una cita desde esta página."}
            </p>
            {contact.whatsapp ? (
              <Link
                className={s.button}
                href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noreferrer"
              >
                Consultar por WhatsApp
              </Link>
            ) : (
              <button className={s.button} onClick={copyMessage}>
                {copied ? "Mensaje copiado" : "Copiar mi mensaje"}
              </button>
            )}
            <p role="status" className={s.copyStatus}>
              {copied
                ? "Tu mensaje está listo para pegar y compartir."
                : copyError
                  ? "Selecciona y copia el mensaje manualmente."
                  : ""}
            </p>
          </div>
        </dialog>

        <Script
          src="/experience.js"
          type="module"
          strategy="afterInteractive"
          onReady={() => {
            window.dispatchEvent(new Event("balam:motion-ready"));
          }}
        />
      </div>
    </BookingContext.Provider>
  );
}
