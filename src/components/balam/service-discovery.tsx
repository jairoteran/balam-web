"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { categories } from "./services";
import { matchesService } from "./service-search";
import { getServiceTeaser } from "./service-descriptions";
import { servicePhoto, specialtyPhotos } from "./service-photos";
import { ServiceInformation } from "./service-information";
import { Pagination } from "./pagination";
import { useBalamBooking } from "./balam-shell";
import f from "./service-discovery.module.css";

const pageSize = 6;
const catalogue = categories.flatMap(group =>
  group.services.map(service => ({ service, group }))
);
type Entry = (typeof catalogue)[number];

export function ServiceDiscovery({ categoryId }: { categoryId?: string }) {
  // Pre-render the same catalogue on static routes before URL filters hydrate.
  return (
    <main id="contenido-balam" className={f.catalogue}>
      <Suspense fallback={<Catalogue scope={categoryId || categories[0].id} />}>
        <FilteredCatalogue categoryId={categoryId} />
      </Suspense>
    </main>
  );
}

function FilteredCatalogue({ categoryId }: { categoryId?: string }) {
  const params = useSearchParams();
  const query = (params.get("buscar") || "").slice(0, 100);
  const legacy = categories.find(group => group.id === params.get("categoria"));
  const scope = categoryId || legacy?.id || (params.get("ver") === "todos" ? "" : categories[0].id);
  const page = Number(params.get("pagina"));
  return <Catalogue key={scope} scope={scope} initialQuery={query}
    initialPage={Number.isSafeInteger(page) && page > 0 ? page : 1} />;
}

function Catalogue({ scope, initialQuery = "", initialPage = 1 }: {
  scope: string;
  initialQuery?: string;
  initialPage?: number;
}) {
  const [draft, setDraft] = useState(initialQuery);
  const [selected, setSelected] = useState<Entry | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { prepare } = useBalamBooking();

  useEffect(() => { setDraft(initialQuery); }, [initialQuery]);

  const query = draft.trim();
  const active = !query ? categories.find(group => group.id === scope) : undefined;
  const results = catalogue.filter(({ service, group }) =>
    query ? matchesService(service, group.id, query) : !active || group.id === active.id
  );
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const page = draft === initialQuery ? Math.min(initialPage, pages) : 1;
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  const clinical = visible.some(entry => entry.group.id === "estetica");

  function navigate(nextPage: number) {
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("buscar", query);
    else url.searchParams.delete("buscar");
    if (nextPage > 1) url.searchParams.set("pagina", String(nextPage));
    else url.searchParams.delete("pagina");
    if (url.href !== location.href) window.history.pushState(null, "", url);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "start" });
    });
  }

  function changeSearch(value: string) {
    setDraft(value);
    if (!value && initialQuery) {
      const url = new URL(window.location.href);
      url.searchParams.delete("buscar");
      url.searchParams.delete("pagina");
      window.history.replaceState(null, "", url);
    }
  }

  function resetSearch() {
    changeSearch("");
    input.current?.focus();
  }

  return (
    <>
      <header className={f.heading} data-enter>
        <h1>Nuestros <em>servicios</em></h1>
        <form className={f.search} role="search" aria-label="Buscar en todos los servicios"
          onSubmit={event => { event.preventDefault(); if (query) navigate(1); else input.current?.focus(); }}>
          <label htmlFor="balam-catalog-search">Buscar servicio</label>
          <input id="balam-catalog-search" ref={input} type="search" enterKeyHint="search"
            placeholder="Limpieza facial, masaje…" autoComplete="off" maxLength={100}
            value={draft} onChange={event => changeSearch(event.target.value)}
            aria-controls="balam-catalog-results" />
          <button type="submit">Buscar</button>
        </form>
      </header>

      {!query && (
        <nav className={f.specialties} aria-label="Especialidades de belleza">
          {categories.map(group => {
            const photo = specialtyPhotos[group.id];
            return (
              <Link key={group.id} href={`/servicios/${group.id}`} scroll={false}
                aria-current={active === group ? "true" : undefined}>
                <img src={`/${photo.image}-480.webp`} width="480" height="480" alt=""
                  style={{ objectPosition: photo.position }} />
                <span>{group.name}</span>
              </Link>
            );
          })}
        </nav>
      )}

      <section id="balam-catalog-results" aria-labelledby="balam-results-title">
        <div className={f.selectionHeader}>
          <div>
            <h2 id="balam-results-title" ref={title} tabIndex={-1}>
              {query ? "Resultados" : active?.name || "Todos los servicios"}
              <span role="status" aria-live="polite">{results.length} {results.length === 1 ? "servicio" : "servicios"}</span>
            </h2>
            {clinical && <p>{active ? "Requiere valoración profesional y presupuesto individual." : "La medicina estética requiere valoración profesional y presupuesto individual."}</p>}
          </div>
          {query ? (
            <button type="button" onClick={resetSearch}>Borrar búsqueda</button>
          ) : active && (
            <Link href="/servicios?ver=todos" scroll={false}>Ver todos ({catalogue.length})</Link>
          )}
        </div>
        {visible.length ? (
          <ul className={f.serviceGrid}>
            {visible.map(entry => (
              <ServiceRow key={entry.service.name} entry={entry} showGroup={!active}
                onDetails={() => setSelected(entry)} onChoose={() => prepare(entry.service.name)} />
            ))}
          </ul>
        ) : (
          <div className={f.empty}>
            <h3>No encontramos ese servicio</h3>
            <p>Prueba con otro nombre o busca por especialidad.</p>
            <button type="button" onClick={resetSearch}>
              Volver a las especialidades
            </button>
          </div>
        )}
        <Pagination page={page} pages={pages} total={results.length} size={pageSize}
          onChange={navigate} label="Páginas del catálogo" />
        <p className={f.footnote}>
          Verás el precio al revisar tu reserva. Fotografías de inspiración.
          {clinical && " Los procedimientos de medicina estética requieren un profesional habilitado y consentimiento informado."}
        </p>
      </section>

      {selected && (
        <ServiceInformation service={selected.service} categoryName={selected.group.name}
          image={servicePhoto(selected.service.name, selected.group.id).image}
          onDismiss={() => setSelected(null)} onConsult={service => prepare(service.name)} />
      )}
    </>
  );
}

function ServiceRow({ entry: { service, group }, showGroup, onDetails, onChoose }: {
  entry: Entry;
  showGroup: boolean;
  onDetails(): void;
  onChoose(): void;
}) {
  const photo = servicePhoto(service.name, group.id);
  return (
    <li>
      <button className={f.photo} type="button" aria-label={`Conocer ${service.name}`}
        aria-haspopup="dialog" onClick={onDetails}>
        <img src={`/${photo.image}-480.webp`} alt={photo.alt} width="480" height="600" loading="lazy"
          style={{ objectPosition: photo.position }} />
      </button>
      <div className={f.serviceWords}>
        {showGroup && <span>{group.name}</span>}
        <h3>{service.name}</h3>
        <p>{getServiceTeaser(service.name)}</p>
        <div className={f.actions}>
          <button type="button" aria-label={`Ver detalles de ${service.name}`}
            aria-haspopup="dialog" onClick={onDetails}>Ver detalles</button>
          <button type="button" aria-label={`Elegir ${service.name}`} aria-haspopup="dialog"
            onClick={onChoose}>Elegir</button>
        </div>
      </div>
    </li>
  );
}
