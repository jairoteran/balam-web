import Link from "next/link";
import s from "@/components/balam/status-page.module.css";
export default function BalamNotFound() {
 return <main id="contenido-balam" className={s.page}><p className={s.number}>404</p><h1>No encontramos esta página.</h1><p>Puede que la dirección haya cambiado o que este servicio ya no esté disponible. Puedes continuar desde Inicio o explorar los cuidados de BALAM.</p><div className={s.actions}><Link href="/">Volver a Inicio</Link><Link href="/servicios">Explorar servicios</Link></div></main>;
}
