"use client";
import Link from "next/link";
import { BalamExperience } from "./experience";
import { categories } from "./services";
import { useBalamBooking } from "./balam-shell";
import s from "./balam.module.css";
function Picture({ name,alt,priority=false }: { name:string;alt:string;priority?:boolean }) { return <img src={`/${name}-960.webp`} srcSet={`/${name}-480.webp 480w, /${name}-960.webp 960w, /${name}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, 50vw" alt={alt} width="960" height="1200" loading={priority ? "eager":"lazy"} fetchPriority={priority ? "high":"auto"} decoding="async" />; }
export function BalamHome() {
 const {prepare}=useBalamBooking();
 return <main id="contenido-balam">
  <section className={s.hero} aria-labelledby="balam-title">
   <div className={s.heroHeading}><p className={s.eyebrow}>Beauty & Aesthetics<br /> Ficoa, Ambato</p><h1 id="balam-title">Todo empieza<br /><em>por ti.</em></h1><div className={s.heroAside}><p>Maquillaje, mirada y cuidado personal. Un espacio para elegir cómo quieres sentirte.</p><button type="button" className={s.button} onClick={()=>prepare()}>Preparar mi cita</button></div></div>
   <div className={s.heroGallery}><div><Picture name="face" alt="Inspiración de maquillaje profesional" priority /></div><div><Picture name="editorial" alt="Inspiración de cuidado y maquillaje en un estudio de belleza" priority /></div><div><Picture name="nails-red" alt="Inspiración de manicura roja" priority /></div></div>
   <div className={s.heroCaption}><span>Tu belleza. Tu esencia. Tu poder.</span><Link href="/servicios">Descubrir servicios y precios</Link><span>BALAM · Beauty Studio</span></div>
  </section>
  <section className={s.edition} aria-labelledby="edition-title"><div className={s.sectionTitle} data-reveal><div><p className={s.eyebrow}>La carta de belleza</p><h2 id="edition-title">Un detalle. <em>Todo cambia.</em></h2></div><Link className={s.outline} href="/servicios">Ver todos los servicios</Link></div><div className={s.editorialCards}>{[
   {href:"/servicios/maquillaje",image:"campaign",name:"Maquillaje",copy:"Natural, glam o con toda tu actitud.",price:"Desde $25"},
   {href:"/servicios/unas",image:"nails-care",name:"Manos & pies",copy:"Tu próximo color favorito empieza aquí.",price:"Ver opciones y precios"},
   {href:"/servicios/mirada",image:"lashes",name:"La mirada",copy:"Cejas y pestañas que acompañan tus facciones.",price:"Ver opciones y precios"},
  ].map((item,index)=><Link href={item.href} key={item.href} className={s.editorialCard} data-reveal><div><Picture name={item.image} alt={`Inspiración de ${item.name.toLocaleLowerCase("es")}`} /><span>0{index+1}</span></div><h3>{item.name}</h3><p>{item.copy}</p><span className={s.cardLink}>{item.price}</span></Link>)}</div><nav className={s.categoryLinks} aria-label="Todas las especialidades">{categories.filter(c=>!['maquillaje','unas','mirada'].includes(c.id)).map(c=><Link href={`/servicios/${c.id}`} key={c.id}>{c.name}</Link>)}</nav></section>
  <BalamExperience />
  <section className={s.bridalFeature} aria-labelledby="home-bridal-title"><div className={s.bridalPhoto} data-reveal><Picture name="bride" alt="Inspiración de maquillaje de novia" /></div><div className={s.bridalCopy} data-reveal><p className={s.eyebrow}>Novias BALAM</p><h2 id="home-bridal-title">Un sí.<br /><em>Muy tuyo.</em></h2><p>Tu vestido, tus emociones y un maquillaje que se sienta contigo. Descubre las opciones para tu gran día.</p><Link className={s.button} href="/novias">Descubrir novias</Link></div></section>
 </main>;
}
export { BalamBridal,BalamServices,BalamServiceCategory,BalamContact } from "./interior-pages";
