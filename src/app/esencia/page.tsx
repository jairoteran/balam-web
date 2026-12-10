import type { Metadata } from "next";
import { BalamEssence } from "@/components/balam/balam-home";

export const metadata: Metadata = {
  title: "Nuestra esencia",
  description:
    "Conoce la esencia de BALAM Beauty & Aesthetics. Belleza inspirada en tus facciones, tu estilo y tu forma de expresarte.",
};
export default function EssencePage() {
  return <BalamEssence />;
}
