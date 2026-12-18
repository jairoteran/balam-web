"use client";
import Link from "next/link";
import { BalamExperience } from "./experience";
import { HomeServiceCarousel } from "./home-service-carousel";
import { categories } from "./services";
import { useBalamBooking } from "./balam-shell";
import s from "./balam.module.css";
function Picture({ name,alt,priority=false }: { name:string;alt:string;priority?:boolean }) { return <img src={`/${name}-960.webp`} srcSet={`/${name}-480.webp 480w, /${name}-960.webp 960w, /${name}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, 50vw" alt={alt} width="960" height="1200" loading={priority ? "eager":"lazy"} fetchPriority={priority ? "high":"auto"} decoding="async" />; }
export function BalamHome() {
 const {prepare}=useBalamBooking();
 return <main id="contenido-balam">
  <section className={s.hero} aria-labelledby="balam-title">
   <div className={s.heroHeading}><p className={s.eyebrow}>Medicina estética & cosmetología · Para ella y para él</p><h1 id="balam-title">Todo empieza{" "}<em>por ti.</em></h1><button type="button" className={s.button} onClick={()=>prepare()}>Preparar mi cita</button></div>
   <HomeServiceCarousel />
   <div className={s.heroCaption}><span>Tu piel. Tu cuidado. Tu momento.</span><Link href="/servicios">Descubrir los servicios</Link><span>BALAM · Beauty & Aesthetics</span></div>
  </section>
  <BalamExperience />
  <section className={s.edition} aria-labelledby="edition-title"><div className={s.sectionTitle} data-reveal><div><p className={s.eyebrow}>La carta de belleza</p><h2 id="edition-title">Un detalle. <em>Todo cambia.</em></h2></div><Link className={s.outline} href="/servicios">Ver todos los servicios</Link></div><div className={s.editorialCards}>{[
   {href:"/servicios/estetica",image:"aesthetic-needling",name:"Medicina estética",copy:"Para mujeres y hombres. Conoce las opciones y empieza por una valoración profesional.",action:"Explorar medicina estética"},
   {href:"/servicios/faciales",image:"facial-serum",name:"Cosmetología facial",copy:"Limpieza, hidratación y cuidado según lo que tu piel necesita.",action:"Explorar cuidado facial"},
   {href:"/servicios/corporales",image:"body-cream",name:"Cuidado corporal",copy:"Cremas, masajes y un espacio dedicado al cuidado de tu cuerpo.",action:"Explorar cuidado corporal"},
  ].map((item,index)=><Link href={item.href} key={item.href} className={s.editorialCard} data-reveal><div><Picture name={item.image} alt={`Fotografía de referencia de ${item.name.toLocaleLowerCase("es")}`} /><span>0{index+1}</span></div><h3>{item.name}</h3><p>{item.copy}</p><span className={s.cardLink}>{item.action}</span></Link>)}</div><nav className={s.categoryLinks} aria-label="Todas las especialidades">{categories.filter(c=>!['estetica','faciales','corporales'].includes(c.id)).map(c=><Link href={`/servicios/${c.id}`} key={c.id}>{c.name}</Link>)}</nav></section>
  <section className={s.bridalFeature} aria-labelledby="home-bridal-title"><div className={s.bridalPhoto} data-reveal><Picture name="bride" alt="Inspiración de maquillaje de novia" /></div><div className={s.bridalCopy} data-reveal><p className={s.eyebrow}>Novias BALAM</p><h2 id="home-bridal-title">Un sí.<br /><em>Muy tuyo.</em></h2><p>Tu vestido, tus emociones y un maquillaje que se sienta contigo. Descubre las opciones para tu gran día.</p><Link className={s.button} href="/novias">Descubrir novias</Link></div></section>
 </main>;
}
export { BalamBridal,BalamServices,BalamServiceCategory,BalamContact } from "./interior-pages";
