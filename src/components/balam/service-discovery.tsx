"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import { useRouter,useSearchParams } from "next/navigation";
import { categories,type BalamService } from "./services";
import { matchesService,serviceVisuals } from "./service-search";
import { getServiceTeaser } from "./service-descriptions";
import { servicePhoto } from "./service-photos";
import { ServiceInformation } from "./service-information";
import { Pagination } from "./pagination";
import { useBalamBooking } from "./balam-shell";
import f from "./service-discovery.module.css";
type Selection={service:BalamService;categoryId:string};
export function ServiceDiscovery({categoryId}:{categoryId?:string}) {
 const params=useSearchParams();const router=useRouter();const query=params.get("buscar")||"";const categoryParam=params.get("categoria")||"";const showAll=params.get("ver")==="todos";
 const defaultScope=categoryId || (categories.some(c=>c.id===categoryParam)?categoryParam:query||showAll?"":categories[0].id);
 const [draft,setDraft]=useState(query);const [scope,setScope]=useState(defaultScope);const [pagination,setPagination]=useState({key:"",page:1});const [selected,setSelected]=useState<Selection|null>(null);const title=useRef<HTMLHeadingElement>(null);const {prepare}=useBalamBooking();
 useEffect(()=>{setDraft(query);setScope(defaultScope)},[query,defaultScope]);
 const results=categories.flatMap(group=>group.services.filter(service=>(!scope||group.id===scope)&&matchesService(service,group.id,draft)).map(service=>({service,group})));
 const active=categories.find(c=>c.id===scope);const key=draft+"|"+scope;const pages=Math.max(1,Math.ceil(results.length/6));const page=Math.min(pagination.key===key?pagination.page:1,pages);
 function choose(id:string){setDraft("");setScope(id);if(categoryId&&id){router.push(`/servicios/${id}`);return;}router.replace(`/servicios?${id?"categoria="+id:"ver=todos"}`,{scroll:false});}
 function changePage(next:number){setPagination({key,page:next});requestAnimationFrame(()=>{title.current?.focus({preventScroll:true});title.current?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})})}
 return <div className={f.catalogue}>
  <aside className={f.sidebar}><p className={f.label}>Elige tu cuidado</p><nav aria-label="Especialidades de belleza"><button type="button" aria-pressed={!scope} onClick={()=>choose("")}>Todos los servicios <span>{categories.reduce((total, category) => total + category.services.length, 0)}</span></button>{categories.map(c=><button type="button" key={c.id} aria-pressed={scope===c.id} onClick={()=>choose(c.id)}>{c.name}<span>{c.services.length}</span></button>)}</nav><p className={f.sidebarNote}>Conoce cada técnica antes de elegir.</p></aside>
  <div className={f.catalogBody}><form className={f.search} role="search" aria-label="Buscar en los servicios de BALAM" onSubmit={event=>{event.preventDefault();router.replace(`/servicios?buscar=${encodeURIComponent(draft)}`,{scroll:false})}}><label htmlFor="balam-catalog-search">Buscar un servicio</label><div><input id="balam-catalog-search" type="search" placeholder="Limpieza facial, Dermapen, masaje…" autoComplete="off" maxLength={100} value={draft} onChange={event=>{setDraft(event.target.value);setScope("")}} aria-controls="balam-catalog-results"/><button type="submit" aria-label="Buscar servicios">Buscar</button></div></form>
  <section id="balam-catalog-results" aria-labelledby="balam-results-title"><div className={f.selectionHeader}>{active&&<img src={`/${serviceVisuals[active.id].image}-480.webp`} alt={serviceVisuals[active.id].alt} width="480" height="600"/>}<div><p className={f.label}>{draft?"Tu búsqueda":"La carta BALAM"}</p><h2 id="balam-results-title" ref={title} tabIndex={-1}>{draft?`Resultados para “${draft}”`:active?.name||"Todos los servicios"}</h2><p>{active?.intro||"Encuentra tu próximo cuidado y conoce los detalles de cada opción."}</p><span role="status" aria-live="polite">{results.length} opciones para ti</span></div></div>
  {results.length?<ul className={f.serviceGrid}>{results.slice((page-1)*6,page*6).map(({service,group})=>{const photo=servicePhoto(service.name,group.id);return <li key={group.id+service.name}><button className={f.photo} type="button" aria-label={`Conocer ${service.name}`} aria-haspopup="dialog" onClick={()=>setSelected({service,categoryId:group.id})}><img src={`/${photo.image}-480.webp`} alt={photo.alt} width="480" height="600" loading="lazy"/></button><div className={f.serviceWords}><h3>{service.name}</h3><p className={f.serviceDescription}>{getServiceTeaser(service.name)}</p><div className={f.actions}><button type="button" aria-label={`Ver detalles de ${service.name}`} aria-haspopup="dialog" onClick={()=>setSelected({service,categoryId:group.id})}>Ver detalles</button><button type="button" aria-label={`Reservar ${service.name}`} onClick={()=>prepare(service.name)}>Elegir</button></div></div></li>})}</ul>:<div className={f.empty}><h3>No encontramos ese servicio.</h3><p>Prueba con otra palabra o explora las especialidades.</p><button type="button" onClick={()=>choose("")}>Ver todos los servicios</button></div>}
  <Pagination page={page} pages={pages} total={results.length} size={6} onChange={changePage} label="Páginas del catálogo"/>
  </section></div>
  {selected&&<ServiceInformation service={selected.service} categoryName={categories.find(c=>c.id===selected.categoryId)!.name} image={servicePhoto(selected.service.name,selected.categoryId).image} onDismiss={()=>setSelected(null)} onConsult={service=>prepare(service.name)}/>}
 </div>;
}
