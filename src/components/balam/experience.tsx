"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import e from "./experience.module.css";

const moments = [
  { feeling: "En calma", title: "Regálate una pausa.", copy: "Deja espacio en tu día para ti. Un momento de cuidado, sin otra tarea en tu agenda que prestar atención a tu piel.", image: "skin", alt: "Inspiración de un momento de cuidado facial", service: "Explorar cuidado facial", href: "/servicios/faciales", word: "Respira." },
  { feeling: "Más tú", title: "Reconócete en cada detalle.", copy: "Tu color, tu forma, tu manera de expresarte. Elige esos pequeños detalles que te hacen sentir a gusto contigo.", image: "nails-red", alt: "Inspiración de una manicura roja y cuidada", service: "Explorar manicura y pedicura", href: "/servicios/unas", word: "Exprésate." },
  { feeling: "Lista para brillar", title: "Sal con tu propia actitud.", copy: "Una celebración, una noche especial o ese plan que esperabas. Imagina el maquillaje que quieres llevar y hazlo parte de tu momento.", image: "campaign", alt: "Inspiración de maquillaje con labios rojos y mirada definida", service: "Explorar maquillaje", href: "/servicios/maquillaje", word: "Brilla." },
];

export function BalamExperience() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const rotating = playing && visible && documentVisible && !reducedMotion && !hovered && !focused;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    const updateVisibility = () => setDocumentVisible(!document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener("change", updatePreference);
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting && entries[0].intersectionRatio >= 0.15), { threshold: 0.15 });
    if (section.current) observer.observe(section.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", updatePreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % moments.length), 6000);
    return () => window.clearTimeout(timer);
  }, [active, rotating]);

  const moment = moments[active];
  return <section ref={section} id="experiencia" className={e.experience} aria-labelledby="experience-title" data-rotating={rotating}
    onFocusCapture={event => setFocused(!(event.target instanceof HTMLElement && event.target.dataset.rotationControl === "true"))} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className={e.intro}><p>La experiencia BALAM</p><h2 id="experience-title">¿Cómo quieres<br /><em>sentirte hoy?</em></h2><p>Un rato para cuidarte.<br />Una forma de volver a ti.</p></div>
    <div className={e.scene}>
      <Link href={moment.href} className={e.photograph} aria-label={moment.service}>{moments.map((item, index) => <img key={item.image} src={`/${item.image}-960.webp`} srcSet={`/${item.image}-480.webp 480w, /${item.image}-960.webp 960w, /${item.image}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, 60vw" width="960" height="1200" alt="" loading="lazy" data-active={active === index} />)}<span key={moment.word}>{moment.word}</span></Link>
      <div className={e.story}><div className={e.choices} role="group" aria-label="Cómo quieres sentirte en BALAM" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>{moments.map((item,index) => <button key={item.feeling} type="button" aria-pressed={index === active} aria-controls="balam-feeling-story" onClick={() => setActive(index)}><span>0{index+1}</span>{item.feeling}</button>)}</div>
        <div className={e.copy} id="balam-feeling-story" role="region" aria-live={rotating ? "off" : "polite"} aria-label="Tu momento BALAM"><div key={moment.title}><p className={e.counter}>Tu momento · 0{active+1}</p><h3>{moment.title}</h3><p>{moment.copy}</p><Link href={moment.href}>{moment.service}</Link></div></div>
        <div className={e.controls}><p className={e.note}>Fotografías de inspiración.</p>{!reducedMotion && <button type="button" data-rotation-control="true" aria-controls="balam-feeling-story" onClick={() => setPlaying(value => !value)}>{playing ? "Pausar cambios" : "Reanudar cambios"}</button>}</div>
      </div>
    </div>
  </section>;
}
