"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useBalamBooking } from "./balam-shell";
import { categories, priceLabel } from "./services";
import s from "./balam.module.css";
import g from "./experience-gallery.module.css";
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
const experienceImages = [
  {
    image: "mirada",
    title: "La mirada",
    detail: "Una expresión que lo dice todo.",
    alt: "Inspiración de maquillaje y definición de la mirada",
  },
  {
    image: "detail",
    title: "Los detalles",
    detail: "El color también habla de ti.",
    alt: "Inspiración de manicura: aplicación de esmalte rojo",
  },
  {
    image: "skin",
    title: "El cuidado",
    detail: "Tiempo para ti. Belleza para tu piel.",
    alt: "Inspiración de cuidado de la piel con mascarilla facial",
  },
];

function BalamExperienceGallery() {
  const viewer = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(0);
  const image = experienceImages[selected];
  return (
    <section id="experiencia" className={g.section} aria-labelledby="experience-title">
      <div className={s.wrap}>
        <div className={g.heading}>
          <div>
            <p className={s.eyebrow}>La experiencia BALAM</p>
            <h2 id="experience-title">Belleza en<br /><em>primer plano.</em></h2>
          </div>
          <div className={g.intro}>
            <p>Miradas, colores y pequeños detalles. Explora nuestra inspiración de belleza.</p>
            <p className={g.note}>Imágenes de inspiración. Próximamente, trabajos realizados en BALAM.</p>
          </div>
        </div>
        <div className={g.gallery}>
          <div className={g.stage}>
            {experienceImages.map((item, index) => (
              <button key={item.image} className={g.frame} data-gallery-frame
                data-active={active === index} inert={active !== index}
                aria-hidden={active !== index ? true : undefined}
                aria-label={"Ampliar inspiración: " + item.title}
                onClick={() => { setSelected(index); viewer.current?.showModal(); }}>
                <BalamPicture name={item.image} alt={item.alt} sizes="(max-width:700px) 100vw, 80vw" />
                <span className={g.frameTop} aria-hidden="true">0{index + 1} / 03</span>
                <span className={g.frameWords}>
                  <span className={g.frameTitle}>{item.title}</span>
                  <span className={g.frameDetail}>{item.detail}</span>
                  <span className={g.enlarge}>Ampliar imagen</span>
                </span>
              </button>
            ))}
          </div>
          <div className={g.choices} role="group" aria-label="Seleccionar fotografía de experiencia">
            {experienceImages.map((item, index) => (
              <button key={item.image} className={g.choice}
                aria-label={"Ver " + item.title.toLocaleLowerCase("es")}
                aria-pressed={active === index}
                onClick={() => setActive(index)}>
                <BalamPicture name={item.image} alt="" sizes="(max-width:700px) 30vw, 220px" />
                <span className={g.choiceIndex} aria-hidden="true">0{index + 1}</span>
                <span className={g.choiceName}>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={g.galleryFoot}>
          <p>Elige una imagen para descubrir cada detalle.</p>
          <Link href="/servicios">Explorar servicios</Link>
        </div>
      </div>
      <dialog ref={viewer} className={s.galleryViewer} aria-labelledby="gallery-viewer-title"
        onClick={(event) => { if (event.target === event.currentTarget) viewer.current?.close(); }}>
        <div className={s.galleryViewerTop}>
          <h2 id="gallery-viewer-title">{image.title} <span>· Inspiración visual</span></h2>
          <button type="button" onClick={() => viewer.current?.close()}>Cerrar</button>
        </div>
        <BalamPicture name={image.image} alt={image.alt} sizes="90vw" />
      </dialog>
    </section>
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
            <Link href="/esencia">
              Conoce BALAM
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
      <BalamExperienceGallery />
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
              href: "/esencia",
              image: "beauty",
              title: "Esencia",
              label: "Conoce BALAM",
              detail: "Una forma propia de expresar tu belleza.",
              action: "Conocer la marca",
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
export function BalamEssence() {
  return (
    <BalamPageContent>
      <section
        id="esencia"
        className={s.essence}
        data-moment="word-highlight"
        aria-labelledby="essence-title"
      >
        <div className={s.essencePhoto}>
          <BalamPicture
            name="beauty"
            alt="Retrato editorial con labios rojos y maquillaje de ojos"
            sizes="(max-width: 700px) 100vw, 50vw"
          />
        </div>
        <div className={s.essenceCopy}>
          <p className={s.eyebrow}>Nuestra esencia</p>
          <h1 id="essence-title" className="mo-wh__text">
            Tu belleza tiene algo que nadie más tiene.{" "}
            <strong>Tu esencia.</strong>
          </h1>
          <p>
            Nos inspiran tus facciones, tu estilo y esa forma tan tuya de
            brillar. Tú eliges cómo expresarla.
          </p>
          <Link className={s.textLink} href="/servicios">
            Elige tu ritual
          </Link>
        </div>
      </section>
    </BalamPageContent>
  );
}
export function BalamBridal() {
  const { prepare } = useBalamBooking();
  return (
    <BalamPageContent>
      <section id="novias" className={s.bridal} aria-labelledby="bride-title">
        <div className={s.bridalPhoto}>
          <BalamPicture
            name="bride"
            alt="Inspiración de maquillaje de novia con ojos definidos y labios suaves"
            sizes="(max-width: 700px) 100vw, 50vw"
          />
          <span className={s.bridalSignature} aria-hidden="true">
            Balam bridal
          </span>
        </div>
        <div className={s.bridalCopy}>
          <p className={s.eyebrow}>Novias BALAM</p>
          <h1 id="bride-title">
            El sí.
            <br />
            El brillo.
            <br />
            <em>Tú.</em>
          </h1>
          <p>
            Un maquillaje que acompañe cada emoción y siga hablando de ti. Desde
            la prueba hasta tu gran día.
          </p>
          <dl>
            <div>
              <dt>Maquillaje de novia</dt>
              <dd>$60</dd>
            </div>
            <div>
              <dt>Prueba de maquillaje</dt>
              <dd>$35</dd>
            </div>
            <div>
              <dt>Maquillaje y peinado</dt>
              <dd>Desde $100</dd>
            </div>
          </dl>
          <button
            className={s.button}
            onClick={() => prepare("Maquillaje de novia")}
          >
            Preparar mi cita
          </button>
        </div>
      </section>
    </BalamPageContent>
  );
}
export function BalamServiceCategory({ categoryId }: { categoryId: string }) {
  const category = categoryId;
  const active = categories.find((c) => c.id === category)!;
  const { prepare } = useBalamBooking();
  return (
    <BalamPageContent>
      <section
        id="servicios"
        className={s.catalog}
        aria-labelledby="services-title"
      >
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <div>
              <Link className={s.breadcrumb} href="/servicios">
                Servicios
              </Link>
              <h1 id="services-title">{active.name}</h1>
            </div>
            <p>{active.intro}</p>
          </div>
          <div className={s.catalogGrid}>
            <aside className={s.catalogAside}>
              <div
                className={s.categoryList}
                aria-label="Categorías de servicios"
              >
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={"/servicios/" + c.id}
                    aria-current={category === c.id ? "page" : undefined}
                    className={category === c.id ? s.selected : ""}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
              <p className={s.currencyNote}>
                Precios de referencia en USD.
                <br />
                El valor final se confirma al coordinar.
              </p>
            </aside>
            <div
              className={s.servicePanel}
              id="balam-service-list"
              key={category}
            >
              <div className={s.categoryHeading}>
                <h2>Servicios y precios</h2>
                <p>Elige un servicio para preparar tu consulta.</p>
              </div>
              <ul className={s.serviceList}>
                {active.services.map((item) => (
                  <li key={item.name}>
                    <button
                      onClick={() => prepare(item.name)}
                      aria-label={
                        "Preparar cita: " + item.name + ", " + priceLabel(item)
                      }
                    >
                      <span>{item.name}</span>
                      <span className={s.price}>{priceLabel(item)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className={s.catalogNote}>
                {category === "estetica"
                  ? "Requiere valoración por un profesional habilitado, indicación individual, consentimiento informado y confirmación del presupuesto. Hilos de reposición: $35 por hilo; redensificación: $18 por hilo."
                  : category === "mirada"
                    ? "Los retoques se valoran según el estado de las extensiones. Con menos del 60% se requiere un set nuevo. El precio de los efectos especiales varía según el diseño."
                    : "Tarifario preliminar. Consulta disponibilidad y confirma los detalles de tu servicio antes de la cita."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </BalamPageContent>
  );
}
export function BalamServices() {
  return (
    <BalamPageContent>
      <section
        className={s.serviceOverview}
        aria-labelledby="services-overview-title"
      >
        <div className={s.wrap}>
          <div className={s.sectionHead}>
            <div>
              <p className={s.eyebrow}>El universo BALAM</p>
              <h1 id="services-overview-title">
                La carta
                <br />
                <em>de belleza.</em>
              </h1>
            </div>
            <p>
              Maquillaje, mirada y cuidado personal. Encuentra el servicio para
              tu próximo momento BALAM.
            </p>
          </div>
          <div className={s.overviewGrid}>
            <div className={s.overviewPhoto}>
              <BalamPicture
                name="noir"
                alt="Retrato de belleza con maquillaje y labios rojos"
                sizes="(max-width:700px) 90vw, 40vw"
                priority
              />
            </div>
            <div className={s.categoryIndex}>
              {categories.map((c) => (
                <Link key={c.id} href={"/servicios/" + c.id}>
                  <div>
                    <h2>{c.name}</h2>
                    <p>{c.intro}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </BalamPageContent>
  );
}
export function BalamContact() {
  const { prepare } = useBalamBooking();
  return (
    <BalamPageContent>
      <section className={s.contactPage} aria-labelledby="contact-title">
        <div className={s.wrap}>
          <p className={s.eyebrow}>Tu momento BALAM</p>
          <h1 id="contact-title">
            Hablemos de
            <br />
            <em>tu próxima cita.</em>
          </h1>
          <div className={s.contactGrid}>
            <div>
              <h2>Encuéntranos en Ambato.</h2>
              <p>Ficoa · Ambato, Ecuador</p>
              <p className={s.contactPending}>
                La dirección exacta y el contacto de reservas estarán
                disponibles próximamente.
              </p>
            </div>
            <div>
              <h2>Prepara tu consulta.</h2>
              <p>
                Elige tu servicio y la fecha que prefieres. Puedes preparar y
                copiar tu mensaje mientras completamos el contacto de reservas.
              </p>
              <button className={s.button} onClick={() => prepare()}>
                Preparar mi cita
              </button>
              <Link className={s.textLink} href="/servicios">
                Ver servicios y precios
              </Link>
            </div>
          </div>
        </div>
      </section>
    </BalamPageContent>
  );
}
