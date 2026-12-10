import type { Metadata } from "next";
import { BalamHome } from "@/components/balam/balam-home";
export const metadata: Metadata = {
  title: "Inicio | BALAM Beauty & Aesthetics",
  description:
    "Tu belleza. Tu esencia. Tu poder. Descubre BALAM Beauty & Aesthetics en Ficoa, Ambato.",
};
export default function BalamPage() {
  return <BalamHome />;
}
