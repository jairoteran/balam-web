"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { business } from "@/lib/business";
import { categories, priceLabel, type BalamService } from "./services";
import { getServiceDescription } from "./service-descriptions";
import { matchesService, serviceVisuals } from "./service-search";
import { ServiceInformation } from "./service-information";
import { servicePhoto } from "./service-photos";
import { useBalamBooking } from "./balam-shell";
import f from "./service-discovery.module.css";

type Selection = { service: BalamService; categoryId: string };
export function ServiceDiscovery() {
  const params = useSearchParams();
  const router = useRouter();
  const query = params.get("buscar") || "";
  const [draft, setDraft] = useState(query);
  const [category, setCategory] = useState("");
  const [preview, setPreview] = useState(0);
  const [selected, setSelected] = useState<Selection | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { prepare } = useBalamBooking();
  const showAll = params.get("ver") === "todos";
  useEffect(() => { setDraft(query); setCategory(""); }, [query]);
  const searching = !!draft.trim() || showAll;
  const matches = categories.flatMap(group => group.services.filter(service => matchesService(service, group.id, draft)).map(service => ({ service, group })));
  const results = matches.filter(item => !category || item.group.id === category);
  const matchingCategories = categories.filter(group => matches.some(item => item.group.id === group.id));
  const selectedCategory = selected ? categories.find(group => group.id === selected.categoryId)! : null;
  function saveQuery(value: string, all = false) {
    const next = new URLSearchParams();
    if (value.trim()) next.set("buscar", value.trim());
    if (all) next.set("ver", "todos");
    router.replace(`/servicios${next.size ? "?" + next.toString() : ""}`, { scroll: false });
  }
  function clear() { setDraft(""); setCategory(""); saveQuery(""); input.current?.focus(); }
  return <>
    <div className={f.finder} id="buscar-servicios">
      <form className={f.search} role="search" aria-label="Buscar en los servicios de BALAM" onSubmit={event => { event.preventDefault(); saveQuery(draft, showAll); }}>
        <label htmlFor="balam-catalog-search">¿Qué servicio estás buscando?</label>
        <div><input ref={input} id="balam-catalog-search" type="search" autoComplete="off" maxLength={100} placeholder="Soft gel, lifting de pestañas, maquillaje…" value={draft} onChange={event => { setDraft(event.target.value); setCategory(""); }} aria-controls="balam-catalog-results" /><button type="submit" aria-label="Buscar servicios">Buscar<span className={f.optionalWord}> servicios</span></button></div>
      </form>
      <div className={f.searchFoot}>
        <p>Busca por nombre o explora una especialidad.</p>
        {searching ? <button type="button" onClick={clear}>Volver a las especialidades</button> : <button type="button" onClick={() => saveQuery("", true)}>Ver los 67 servicios</button>}
      </div>
    </div>
    {searching ? <section className={f.results} id="balam-catalog-results" aria-labelledby="balam-results-title">
      <div className={f.resultsHeading}><h2 id="balam-results-title">{draft.trim() ? "Resultados" : "Todos los servicios"}</h2><p role="status" aria-live="polite">{results.length} {results.length === 1 ? "servicio encontrado" : "servicios encontrados"}</p></div>
      {matchingCategories.length > 1 && <div className={f.resultFilters} role="group" aria-label="Filtrar resultados por especialidad"><button type="button" aria-pressed={!category} onClick={() => setCategory("")}>Todas</button>{matchingCategories.map(group => <button type="button" key={group.id} aria-pressed={category === group.id} onClick={() => setCategory(group.id)}>{group.name}</button>)}</div>}
      {results.length ? <ul className={f.resultGrid}>{results.map(({ service, group }) => <li key={group.id + service.name}>
        <button type="button" className={f.resultPhoto} data-image={servicePhoto(service.name, group.id).image} aria-label={`Conocer ${service.name}`} aria-haspopup="dialog" aria-controls="service-information-dialog" onClick={() => setSelected({ service, categoryId: group.id })}><img src={`/${servicePhoto(service.name, group.id).image}-480.webp`} alt={servicePhoto(service.name, group.id).alt} width="480" height="600" loading="lazy" /><span>Imagen de inspiración</span></button>
        <Link href={`/servicios/${group.id}`} className={f.resultCategory}>{group.name}</Link>
        <div className={f.titlePrice}><h3>{service.name}</h3><strong className={f.price}>{priceLabel(service)}</strong></div>
        <p className={f.description}>{getServiceDescription(service.name).summary}</p>
        <div className={f.actions}><button type="button" onClick={() => setSelected({ service, categoryId: group.id })} aria-label={`Ver detalles de ${service.name}`} aria-haspopup="dialog" aria-controls="service-information-dialog">Ver detalles</button><button type="button" onClick={() => prepare(service.name)} aria-label={`Reservar ${service.name}`}>Reservar</button></div>
      </li>)}</ul> : <div className={f.empty}>
        <h3>No encontramos ese servicio.</h3><p>Prueba con una palabra más corta, vuelve a las especialidades o cuéntanos qué buscas.</p><div><button type="button" onClick={clear}>Explorar especialidades</button><a href={business.whatsappHref} target="_blank" rel="noopener noreferrer">Preguntar por WhatsApp</a></div>
      </div>}
    </section> : <section className={f.browse} id="balam-catalog-results" aria-labelledby="balam-specialties-title">
      <div className={f.resultsHeading}><h2 id="balam-specialties-title">Elige tu especialidad</h2><p>7 especialidades · 67 servicios</p></div>
      <div className={f.directoryLayout}>
        <nav className={f.categoryIndex} aria-label="Elegir una especialidad">{categories.map((group,index)=><Link key={group.id} href={`/servicios/${group.id}`} aria-label={`Ver servicios de ${group.name}`} data-preview={preview === index} onMouseEnter={() => setPreview(index)} onFocus={() => setPreview(index)}>
          <span className={f.categoryNumber}>0{index+1}</span><div className={f.thumb}><img src={`/${serviceVisuals[group.id].image}-480.webp`} alt="" width="480" height="600" loading="lazy" /></div><div className={f.indexWords}><h3>{group.name}</h3><span>{group.services.length} servicios</span></div><span className={f.indexAction}>Explorar</span>
        </Link>)}</nav>
        <aside className={f.preview} aria-label="Vista de la especialidad">{categories.map((group,index)=><img key={group.id} src={`/${serviceVisuals[group.id].image}-960.webp`} alt={serviceVisuals[group.id].alt} width="960" height="1200" loading="lazy" data-active={preview===index} aria-hidden={preview!==index} />)}<div key={categories[preview].id}><span>Tu selección · 0{preview+1}</span><h3>{categories[preview].name}</h3><p>{categories[preview].intro}</p><Link href={`/servicios/${categories[preview].id}`}>Descubrir esta especialidad</Link></div></aside>
      </div>
    </section>}
    {selectedCategory && <ServiceInformation service={selected?.service || null} categoryName={selectedCategory.name} image={servicePhoto(selected!.service.name, selectedCategory.id).image} onDismiss={() => setSelected(null)} onConsult={service => prepare(service.name)} />}
  </>;
}
