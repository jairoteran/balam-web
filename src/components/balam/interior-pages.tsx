"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { business } from "@/lib/business";
import { categories, priceLabel, type BalamService } from "./services";
import { matchesService, serviceVisuals } from "./service-search";
import { getServiceDescription } from "./service-descriptions";
import { servicePhoto } from "./service-photos";
import { ServiceDiscovery } from "./service-discovery";
import { ServiceInformation } from "./service-information";
import { useBalamBooking } from "./balam-shell";
import p from "./interior-pages.module.css";

function Photo({ name, alt, className = "", priority = false }: { name: string; alt: string; className?: string; priority?: boolean }) {
  return <div className={`${p.photo} ${className}`}><img src={`/${name}-960.webp`} srcSet={`/${name}-480.webp 480w, /${name}-960.webp 960w, /${name}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, 50vw" width="960" height="1200" alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} /></div>;
}
function Heading({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return <header className={p.heading}><div><p className={p.eyebrow}>{label}</p><h1>{title}</h1></div><p>{children}</p></header>;
}
function ServiceCards({ categoryId, query = "" }: { categoryId: string; query?: string }) {
  const category = categories.find(item => item.id === categoryId)!;
  const { prepare } = useBalamBooking();
  const [selected, setSelected] = useState<BalamService | null>(null);
  const services = category.services.filter(item => matchesService(item, categoryId, query));
  return <>
    <ul className={p.serviceList} id="balam-service-list">{services.map((service,index) => {
      const photo = servicePhoto(service.name,categoryId);
      return <li key={service.name}>
        <button type="button" className={p.servicePhoto} data-image={photo.image} aria-label={`Conocer ${service.name}`} aria-haspopup="dialog" aria-controls="service-information-dialog" onClick={() => setSelected(service)}><Photo name={photo.image} alt={photo.alt} /><span>Inspiración</span></button>
        <div className={p.serviceBody}><div className={p.serviceHeading}><span className={p.number}>0{index+1}</span><h3>{service.name}</h3><strong className={p.price}>{priceLabel(service)}</strong></div><p>{getServiceDescription(service.name).summary}</p><div className={p.actions}><button type="button" onClick={() => setSelected(service)} aria-label={`Ver detalles de ${service.name}`} aria-haspopup="dialog" aria-controls="service-information-dialog">Conocer el servicio</button><button type="button" onClick={() => prepare(service.name)} aria-label={`Reservar ${service.name}`}>Reservar</button></div></div>
      </li>;
    })}</ul>
    {!services.length && <div className={p.empty}><h3>No encontramos ese servicio.</h3><p>Prueba con otra palabra o amplía tu búsqueda.</p><Link className={p.button} href={`/servicios?buscar=${encodeURIComponent(query)}`}>Buscar en todo BALAM</Link></div>}
    <ServiceInformation service={selected} categoryName={category.name} image={selected ? servicePhoto(selected.name,categoryId).image : serviceVisuals[categoryId].image} onDismiss={() => setSelected(null)} onConsult={service => prepare(service.name)} />
  </>;
}
export function BalamServices() {
  return <main id="contenido-balam" className={p.page}><div className={p.container}>
    <Heading label="Servicios y precios" title="La carta BALAM.">Elige una especialidad, encuentra tu servicio y conoce cada detalle antes de reservar.</Heading>
    <Suspense fallback={<p role="status">Preparando los servicios…</p>}><ServiceDiscovery /></Suspense>
    <p className={p.footnote}>Tarifario preliminar en USD. Confirma el precio final y lo incluido antes de tu cita. Fotografías de inspiración.</p>
  </div></main>;
}
export function BalamServiceCategory({ categoryId }: { categoryId: string }) {
  const category = categories.find(item => item.id === categoryId)!;
  const [search,setSearch] = useState({ categoryId,value:"" });
  const query = search.categoryId === categoryId ? search.value : "";
  const count = category.services.filter(service => matchesService(service,categoryId,query)).length;
  return <main id="contenido-balam" className={p.page}><div className={p.container}>
    <Heading label="Encuentra tu servicio" title={category.name}>{category.intro}</Heading>
    <nav className={p.specialties} aria-label="Especialidades de belleza">{categories.map(item => <Link key={item.id} href={`/servicios/${item.id}`} aria-current={item.id === categoryId ? "page" : undefined}>{item.name}</Link>)}</nav>
    <div className={p.categoryLayout}><aside className={p.catalogTools}><p className={p.eyebrow}>Tu selección</p><h2>El detalle<br /><em>lo eliges tú.</em></h2><form className={p.search} role="search" aria-label="Revisar servicios de esta especialidad" onSubmit={event => event.preventDefault()}><label htmlFor="balam-category-search">Buscar en {category.name.toLocaleLowerCase("es")}</label><input id="balam-category-search" type="search" placeholder="Nombre del servicio" maxLength={100} autoComplete="off" value={query} aria-controls="balam-service-list" onChange={event => setSearch({ categoryId,value:event.target.value })} />{query && <button type="button" onClick={() => setSearch({ categoryId,value:"" })}>Borrar búsqueda</button>}<p role="status" aria-live="polite">{count} opciones · USD</p></form><Link className={p.back} href="/servicios">Todas las especialidades</Link></aside><section className={p.catalog} aria-label={`Servicios de ${category.name}`}><ServiceCards key={categoryId} categoryId={categoryId} query={query} /></section></div>
    <p className={p.footnote}>Precios de referencia en USD. {categoryId === "estetica" ? "Los procedimientos requieren valoración, profesional habilitado, consentimiento informado y presupuesto individual. Hilos de reposición: $35 por hilo; redensificación: $18 por hilo." : categoryId === "mirada" ? "El mantenimiento depende del estado de las extensiones. Con menos del 60% se requiere un set nuevo; los efectos especiales varían según el diseño." : "El precio final, los complementos y la disponibilidad se confirman al coordinar."}</p>
  </div></main>;
}
export function BalamBridal() {
  return <main id="contenido-balam" className={p.page}><div className={p.container}>
    <section className={p.bridalOpening} aria-labelledby="bridal-title"><Photo name="bride" alt="Inspiración de maquillaje para una novia" priority /><div><p className={p.eyebrow}>Novias BALAM</p><h1 id="bridal-title">El sí.<br /><em>Más tuyo.</em></h1><p>Que tu maquillaje acompañe lo que sientes. Comparte tu idea y elige cómo quieres verte en tu gran día.</p><a className={p.button} href="#bridal-options">Ver las opciones de novia</a><span className={p.signature}>Una fecha. Todos tus detalles.</span></div></section>
    <section className={p.bridalCollection} aria-labelledby="bridal-options"><div className={p.collectionHeading}><p className={p.eyebrow}>Tu preparación</p><h2 id="bridal-options">Empieza por<br /><em>imaginarte.</em></h2><p>Una prueba para explorar tu estilo o el maquillaje para tu boda. Conoce cada opción y coordina tu fecha con BALAM.</p></div><ServiceCards categoryId="novias" /></section>
    <div className={p.bridalJourney}><p>Antes del gran día</p><ol><li><span>01</span><strong>Tu idea</strong><p>La fecha, el vestido y esas referencias que te hacen sentir tú.</p></li><li><span>02</span><strong>Los detalles</strong><p>El servicio, el acabado, los complementos y el presupuesto.</p></li><li><span>03</span><strong>Tu momento</strong><p>Los horarios y la preparación, acordados contigo antes de la cita.</p></li></ol></div>
    <p className={p.footnote}>Precios de referencia en USD. Confirma lo incluido y la disponibilidad para tu fecha. Fotografías de inspiración.</p>
  </div></main>;
}
export function BalamContact() {
  const { prepare } = useBalamBooking();
  return <main id="contenido-balam" className={p.page}><div className={p.container}>
    <Heading label="Contacto y ubicación" title="Hablemos.">Un servicio que te interesa, una fecha especial o tu próxima visita. Aquí puedes encontrarnos.</Heading>
    <div className={p.contactLayout}><Photo name="beauty" alt="Inspiración de maquillaje con labios rojos" /><div className={p.contactMethods}><a href={business.whatsappHref} target="_blank" rel="noopener noreferrer"><span>01 · WhatsApp</span><strong>{business.phone}</strong><p>Consulta y coordina tu cita</p></a><a href={business.emailHref}><span>02 · Correo</span><strong>{business.email}</strong><p>Escríbenos a BALAM</p></a><a href={business.mapHref} target="_blank" rel="noopener noreferrer"><span>03 · Visítanos</span><strong>Ficoa, Ambato.</strong><p>Ver ubicación en Google Maps</p></a><a href={business.phoneHref} className={p.call}>Llamar a BALAM</a><div className={p.appointment}><p>¿Quieres conocer la agenda?</p><button className={p.button} type="button" onClick={() => prepare()}>Probar la agenda</button><span>Modo de prueba. No confirma citas ni envía tus datos.</span></div></div></div>
  </div></main>;
}
