"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ImageBackedVisual } from "./image-backed-visual";
import e from "./experience.module.css";

const moments = [
  { feeling: "En calma", title: "Una pausa para tu piel.", copy: "Baja el ritmo. Dedica un momento a la limpieza y al cuidado de tu rostro, con una atención que empieza por escuchar qué buscas.", image: "facial-cream", position: "50% 45%", alt: "Fotografía de referencia de aplicación de crema durante un cuidado facial", service: "Explorar cuidado facial", href: "/servicios/faciales", word: "Respira." },
  { feeling: "Más tú", title: "Tu cara limpia. Tu belleza al natural.", copy: "Sin un look que preparar. Solo tú y ese gusto de dedicarle tiempo a tu piel. Explora las opciones de limpieza e hidratación facial.", image: "skin-fresh", position: "50% 42%", alt: "Fotografía de referencia de un rostro al natural durante su limpieza", service: "Descubrir limpieza e hidratación", href: "/servicios/faciales", word: "Naturalmente tú." },
  { feeling: "A tu manera", title: "El cuidado también es para ti.", copy: "Cada rostro es distinto. Conoce la medicina estética para mujeres y hombres y conversa sobre tus objetivos en una valoración profesional.", image: "skin-male-care", position: "50% 25%", alt: "Hombre aplicando crema facial, fotografía de referencia de cuidado masculino", service: "Explorar medicina estética", href: "/servicios/estetica", word: "Más tú." },
];

export function BalamExperience() {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const section = useRef<HTMLElement>(null);
  const rotating = visible && documentVisible && !reducedMotion && !hovered && !focused;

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
    const timer = window.setTimeout(() => setActive(index => (index + 1) % moments.length), 3500);
    return () => window.clearTimeout(timer);
  }, [active, rotating]);

  const moment = moments[active];
  return <section ref={section} id="experiencia" className={e.experience} aria-labelledby="experience-title" data-rotating={rotating}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className={e.scene}><div className={e.story}><p className={e.label}>Tu momento BALAM</p><h2 id="experience-title">¿Cómo quieres<br /><em>sentirte hoy?</em></h2><div className={e.choices} role="group" aria-label="Cómo quieres sentirte en BALAM" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}>{moments.map((item,index)=><button key={item.feeling} type="button" aria-pressed={index===active} aria-controls="balam-feeling-story" onClick={()=>setActive(index)}><span>0{index+1}</span>{item.feeling}</button>)}</div><div className={e.copy} id="balam-feeling-story" role="region" aria-live={rotating?"off":"polite"} aria-label="Tu momento BALAM"><div key={moment.title}><h3>{moment.title}</h3><p>{moment.copy}</p><Link href={moment.href}>{moment.service}</Link></div></div><div className={e.controls}><p>Fotografías de inspiración</p></div></div><Link href={moment.href} className={e.photograph} aria-label={moment.service}><ImageBackedVisual image={moment.image} position={moment.position} alt={moment.alt} reducedMotion={reducedMotion}/><span key={moment.word}>{moment.word}</span></Link></div>
  </section>;
}
