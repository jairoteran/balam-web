import Link from "next/link";
import { business } from "@/lib/business";
import { pageMetadata } from "@/lib/seo";
import s from "@/components/balam/status-page.module.css";
export const metadata = { ...pageMetadata("Gracias", "Información para preparar tu próxima visita a BALAM en Ficoa, Ambato.", "/gracias"), robots: { index: false, follow: true } };
export default function ThankYouPage() {
  return <main id="contenido-balam" className={s.page}><h1>Gracias por elegir cuidarte.</h1><p>Si completaste una reserva real, conserva la referencia que apareció al finalizar y revisa tu correo. Si recorriste la agenda de prueba, todavía no se ha reservado ninguna cita.</p><p>Para confirmar detalles o resolver una duda, habla con BALAM. Nos encontramos en {business.address}, {business.floor.toLocaleLowerCase("es")}, Ficoa, Ambato.</p><div className={s.actions}><a href={business.whatsappHref} target="_blank" rel="noopener noreferrer">Hablar con BALAM</a><Link href="/">Volver a Inicio</Link></div></main>;
}
