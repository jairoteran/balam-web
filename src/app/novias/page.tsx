import type { Metadata } from "next";
import { BalamBridal } from "@/components/balam/balam-home";

export const metadata: Metadata = {
  title: "Novias",
  description:
    "Maquillaje de novia, prueba de maquillaje y opciones de peinado en BALAM, Ficoa, Ambato. Conoce los servicios para tu gran día.",
};
export default function BridalPage() {
  return <BalamBridal />;
}
