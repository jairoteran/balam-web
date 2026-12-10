import type { Metadata } from "next";
import { BalamContact } from "@/components/balam/balam-home";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Prepara tu consulta para BALAM Beauty & Aesthetics en Ficoa, Ambato. Elige tu servicio y la fecha que prefieres para tu próxima visita.",
};
export default function ContactPage() {
  return <BalamContact />;
}
