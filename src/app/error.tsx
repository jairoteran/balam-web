"use client";
import Link from "next/link";
import s from "@/components/balam/status-page.module.css";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset(): void }) {
  return <main id="contenido-balam" className={s.page}><h1>No pudimos cargar esta página.</h1><p>Vuelve a intentarlo en un momento. Si necesitas coordinar tu visita, encontrarás los canales de BALAM en Contacto.</p><div className={s.actions}><button type="button" onClick={reset}>Volver a intentar</button><Link href="/contacto">Contactar con BALAM</Link></div></main>;
}
