import type { Metadata } from "next";
import { BalamServices } from "@/components/balam/balam-home";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "La carta de belleza de BALAM: medicina estética, cosmetología facial, cuidado corporal, cejas, pestañas, novias y maquillaje en Ambato.",
};
export default function ServicesPage() {
  return <BalamServices />;
}
