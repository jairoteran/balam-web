import Link from "next/link";
import { business } from "@/lib/business";
import f from "./site-footer.module.css";
export function SiteFooter() {
  return <footer className={f.footer}><div className={f.inner}>
    <div className={f.identity}><Link href="/" aria-label="BALAM, volver al inicio"><img src="/wordmark.png" alt="BALAM Beauty & Aesthetics" width="496" height="142" /></Link><div><p>Ficoa · Ambato, Ecuador</p><a href={business.mapHref} target="_blank" rel="noopener noreferrer">Cómo llegar</a></div><div className={f.direct}><a href={business.phoneHref}>{business.phone}</a><a href={business.emailHref}>{business.email}</a></div></div>
    <nav className={f.explore} aria-label="Explorar BALAM"><Link href="/">Inicio</Link><Link href="/#experiencia">Experiencia</Link><Link href="/servicios">Servicios y precios</Link><Link href="/novias">Novias</Link><Link href="/contacto">Contacto</Link><a href={business.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a></nav>
    <div className={f.bottom}><span>© {new Date().getFullYear()} BALAM</span><nav aria-label="Información legal del sitio"><Link href="/privacidad">Privacidad</Link><Link href="/cookies">Cookies</Link><Link href="/condiciones">Condiciones de reserva</Link><Link href="/aviso-legal">Información del sitio</Link><Link href="/accesibilidad">Accesibilidad</Link><a href="/credits.html">Créditos de imágenes</a></nav></div>
  </div></footer>;
}
