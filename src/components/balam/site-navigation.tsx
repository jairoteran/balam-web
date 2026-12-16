"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { categories } from "./services";
import n from "./site-navigation.module.css";

const destinations = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/novias", label: "Novias" },
  { href: "/contacto", label: "Contacto" },
];
const categoryLabels: Record<string, string> = {
  maquillaje: "Maquillaje", mirada: "Cejas y pestañas", unas: "Manicura y pedicura", faciales: "Cuidado facial",
  corporales: "Cuidado corporal", novias: "Novias", estetica: "Medicina estética",
};

export function SiteHeader({ onBook }: { onBook(): void }) {
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!header.current) return;
    const root = document.documentElement;
    const previous = root.style.getPropertyValue("--balam-navigation-height");
    const observer = new ResizeObserver(entries => {
      root.style.setProperty("--balam-navigation-height", `${entries[0].target.getBoundingClientRect().height}px`);
    });
    observer.observe(header.current);
    return () => {
      observer.disconnect();
      if (previous) root.style.setProperty("--balam-navigation-height", previous);
      else root.style.removeProperty("--balam-navigation-height");
    };
  }, []);
  return <header ref={header} className={n.header} data-light={false}>
    <Link className={n.brand} href="/" aria-label="BALAM, inicio"><img src="/wordmark.png" alt="BALAM Beauty & Aesthetics" width="496" height="142" /></Link>
    <nav className={n.primary} aria-label="Navegación principal">
      {destinations.map(item => {
        const selected = pathname === item.href || (item.href === "/servicios" && pathname.startsWith("/servicios/"));
        return <Link key={item.href} href={item.href} aria-current={selected ? "page" : undefined}>{item.label}</Link>;
      })}
    </nav>
    <button className={n.book} type="button" onClick={onBook}>Reservar mi cita</button>
  </header>;
}

export function PageNavigation() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  const category = categories.find(item => pathname === `/servicios/${item.id}`);
  const legalLabels: Record<string, string> = { "/privacidad": "Privacidad", "/cookies": "Cookies", "/condiciones": "Condiciones de reserva", "/aviso-legal": "Información del sitio", "/accesibilidad": "Accesibilidad" };
  const current = category?.name || destinations.find(item => item.href === pathname)?.label || legalLabels[pathname] || "BALAM";
  return <div className={n.context} data-light="true">
    <div className={n.contextInner}>
      <nav aria-label="Ruta de navegación" className={n.breadcrumb}><ol>
        <li><Link href="/">Inicio</Link></li>
        {category && <li><Link href="/servicios">Servicios</Link></li>}
        <li aria-current="page">{current}</li>
      </ol></nav>
    </div>
  </div>;
}

export function SpecialtyNavigation({ activeCategory }: { activeCategory: string }) {
  return <nav className={n.specialties} data-light="true" aria-label="Especialidades de belleza">
    {categories.map(item => <Link key={item.id} href={`/servicios/${item.id}`} aria-label={item.name} aria-current={activeCategory === item.id ? "page" : undefined}>{categoryLabels[item.id]}</Link>)}
  </nav>;
}

