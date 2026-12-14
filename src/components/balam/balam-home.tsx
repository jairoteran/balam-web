"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import s from "./balam.module.css";
import { BalamExperience } from "./experience";
function BalamPicture({
  name,
  alt,
  sizes,
  priority = false,
}: {
  name: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <img
      src={"/" + name + "-960.webp"}
      srcSet={
        "/" +
        name +
        "-480.webp 480w, /" +
        name +
        "-960.webp 960w, /" +
        name +
        "-1600.webp 1600w"
      }
      sizes={sizes}
      alt={alt}
      width="1600"
      height="2000"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      data-source="stand-in"
      data-subject={name}
    />
  );
}

function BalamPageContent({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = root.current;
    const mount = () => {
      if (element) void window.balamExperience?.mount(element);
    };
    mount();
    window.addEventListener("balam:motion-ready", mount);
    return () => {
      window.removeEventListener("balam:motion-ready", mount);
      if (element) window.balamExperience?.unmount(element);
    };
  }, []);
  return (
    <main id="contenido-balam" ref={root}>
      {children}
    </main>
  );
}
export function BalamHome() {
  return (
    <BalamPageContent>
      <section
        id="inicio"
        className={s.hero}
        data-enter
        aria-labelledby="balam-title"
      >
        <div className={s.heroPhoto}>
          <BalamPicture
            name="campaign"
            alt="Retrato de belleza con maquillaje intenso y labios rojos"
            sizes="(max-aspect-ratio: 1/1) 70vh, 65vw"
            priority
          />
        </div>
        <div className={s.wrap + " " + s.heroInner}>
          <div className={s.heroCopy}>
            <p className={s.eyebrow}>
              Beauty & Aesthetics <span /> Ficoa, Ambato
            </p>
            <h1 id="balam-title">
              <span>Tu esencia.</span>
              <em>Tu poder.</em>
            </h1>
            <div className={s.heroAction}>
              <p>
                Maquillaje, mirada y cuidado personal.
                <br />
                Belleza que se expresa a tu manera.
              </p>
              <Link className={s.button} href="/servicios">
                Ver servicios
              </Link>
            </div>
          </div>
          <div className={s.heroFoot}>
            <span>Tu belleza. Tu esencia. Tu poder.</span>
            <Link href="/#experiencia">
              Descubre la experiencia
            </Link>
            <span>Maquillaje desde $25</span>
          </div>
        </div>
        <img
          className={s.heroMark}
          src="/mark.png"
          alt=""
          width="100"
          height="160"
          aria-hidden="true"
        />
      </section>
      <BalamExperience />
      <section
        className={s.universe}
        aria-labelledby="universe-title"
        data-moment="word-highlight"
      >
        <div className={s.universeHeading}>
          <p className={s.eyebrow}>El universo BALAM</p>
          <h2 id="universe-title" className="mo-wh__text">
            Tu momento. <em>Tus reglas.</em>
          </h2>
          <p>
            Belleza que se vive.
            <br />
            Elige por dónde empezar.
          </p>
        </div>
        <div className={s.universeDoors}>
          {[
            {
              href: "/servicios",
              image: "noir",
              title: "Belleza",
              label: "Servicios y precios",
              detail: "Maquillaje, mirada, piel y mucho más.",
              action: "Explorar servicios",
              alt: "Inspiración de maquillaje con labios rojos",
            },
            {
              href: "/novias",
              image: "bride",
              title: "Novias",
              label: "Tu gran día",
              detail: "Cada emoción. Cada detalle. Tú.",
              action: "Descubrir novias",
              alt: "Inspiración de maquillaje de novia",
            },
            {
              href: "/contacto",
              image: "beauty",
              title: "Tu cita",
              label: "Contacto y ubicación",
              detail: "Encuéntranos en Ficoa, Ambato.",
              action: "Contactar con BALAM",
              alt: "Retrato de belleza con maquillaje expresivo",
            },
          ].map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={s.universeDoor}
              aria-label={item.action}
            >
              <BalamPicture
                name={item.image}
                alt={item.alt}
                sizes="(max-width: 700px) 100vw, 65vw"
              />
              <div className={s.doorTop}>
                <span>0{index + 1}</span>
                <span>{item.label}</span>
              </div>
              <div className={s.doorWords}>
                <h3>{item.title}</h3>
                <div className={s.doorDetail}>
                  <p>{item.detail}</p>
                  <span>
                    {item.action}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </BalamPageContent>
  );
}
export { BalamBridal, BalamServiceCategory, BalamServices, BalamContact } from "./interior-pages";
