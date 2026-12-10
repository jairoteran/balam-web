import type { Metadata } from "next";
import { BalamServices } from "@/components/balam/balam-home";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "La carta de belleza de BALAM: maquillaje, cejas y pestañas, manicura, faciales, cuidado corporal, novias y medicina estética en Ambato.",
};
export default function ServicesPage() {
  return <BalamServices />;
}
