"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import c from "./home-service-carousel.module.css";

const photographs = [
  { image: "aesthetic", title: "Medicina estética", href: "/servicios/estetica", alt: "Fotografía de referencia de atención estética facial", position: "50% 48%" },
  { image: "facial-serum", title: "Cosmetología facial", href: "/servicios/faciales", alt: "Aplicación de un producto de cuidado sobre el rostro", position: "50% 42%" },
  { image: "body-massage", title: "Cuidado corporal", href: "/servicios/corporales", alt: "Fotografía de referencia de un masaje de espalda", position: "50% 42%" },
  { image: "skin-male-care", title: "Cuidado masculino", href: "/servicios/faciales", alt: "Hombre aplicando crema de cuidado facial", position: "50% 30%" },
  { image: "lashes", title: "Cejas & pestañas", href: "/servicios/mirada", alt: "Fotografía de referencia de aplicación de extensiones de pestañas", position: "50% 50%" },
  { image: "bride", title: "Novias", href: "/novias", alt: "Inspiración de maquillaje de novia", position: "50% 30%" },
  { image: "skin-fresh", title: "Limpieza facial", href: "/servicios/faciales", alt: "Rostro al natural durante una rutina de limpieza", position: "50% 42%" },
  { image: "beauty", title: "Maquillaje", href: "/servicios/maquillaje", alt: "Inspiración de maquillaje social con labios rojos", position: "50% 30%" },
];
const copies = 3;
const trackPhotographs = [...photographs.slice(-copies), ...photographs, ...photographs.slice(0, copies)];

export function HomeServiceCarousel() {
  const [index, setIndex] = useState(copies);
  const [transition, setTransition] = useState(true);
  const [moving, setMoving] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const region = useRef<HTMLElement>(null);
  const started = useRef(false);
  const current = ((index - copies) % photographs.length + photographs.length) % photographs.length;
  const playing = !focused && visible && documentVisible && !reducedMotion;

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReducedMotion(preference.matches); setVisibleCount(innerWidth <= 700 ? 1 : innerWidth <= 1100 ? 2 : 3); };
    const updateDocument = () => setDocumentVisible(!document.hidden);
    update(); updateDocument();
    preference.addEventListener("change", update);
    window.addEventListener("resize", update);
    document.addEventListener("visibilitychange", updateDocument);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    if (region.current) observer.observe(region.current);
    return () => { observer.disconnect(); preference.removeEventListener("change", update); window.removeEventListener("resize", update); document.removeEventListener("visibilitychange", updateDocument); };
  }, []);

  // Reset at a duplicate frame without animating back through the whole strip.
  useEffect(() => {
    if (transition) return;
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setTransition(true)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [transition]);

  useEffect(() => {
    if (!moving) return;
    const timeout = setTimeout(() => {
      if (index < copies || index >= photographs.length + copies) {
        setTransition(false);
        setIndex(copies + current);
      }
      setMoving(false);
    }, reducedMotion ? 0 : 650);
    return () => clearTimeout(timeout);
  }, [moving, index, current, reducedMotion]);

  useEffect(() => {
    if (!playing || moving || !transition) return;
    const timer = setTimeout(() => { started.current = true; setMoving(true); setIndex(value => value + 1); }, started.current ? 2200 : 800);
    return () => clearTimeout(timer);
  }, [playing, moving, transition, index]);

  return <section ref={region} className={c.carousel} aria-roledescription="carrusel" aria-label="Servicios de BALAM" data-playing={playing}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className={c.viewport}>
      <div className={c.track} data-transition={transition && !reducedMotion} style={{ transform: `translateX(calc(${index} * -1 * (100% + var(--photo-gap)) / var(--photos-visible)))` }}>
        {trackPhotographs.map((photo, tileIndex) => {
          const exposed = tileIndex >= index && tileIndex < index + visibleCount;
          return <Link className={c.photograph} href={photo.href} key={`${tileIndex}-${photo.image}`} tabIndex={exposed ? 0 : -1} aria-hidden={!exposed}>
            <img src={`/${photo.image}-960.webp`} srcSet={`/${photo.image}-480.webp 480w, /${photo.image}-960.webp 960w, /${photo.image}-1600.webp 1600w`} sizes="(max-width:700px) 100vw, (max-width:1100px) 50vw, 34vw" width="960" height="1200" alt={photo.alt} style={{ objectPosition: photo.position }} loading="eager" fetchPriority={tileIndex >= copies && tileIndex < copies + 3 ? "high" : "low"} decoding="async" />
            <span>{photo.title}</span>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}
