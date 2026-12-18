import type { BalamService } from "./services";

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/polygel/g, "poligel").replace(/softgel/g, "soft gel")
    .replace(/semi[ -]+permanente/g, "semipermanente").replace(/[^a-z0-9]+/g, " ").trim();
}

export function matchesService(service: BalamService, category: string, query: string) {
  const name = normalizeSearch(service.name);
  let aliases = "";
  if (category === "maquillaje") aliases = "maquillaje makeup";
  if (category === "mirada") aliases = /ceja|henna|depilacion/.test(name) ? "cejas ceja brows" : "pestanas pestana lashes";
  if (category === "unas") aliases = name.includes("pedicura") ? "pies pedicure" : "manos unas manicura manicure";
  if (category === "faciales") aliases = "facial faciales rostro";
  if (category === "corporales") aliases = "corporal corporales cuerpo";
  if (category === "novias") aliases = "novia novias boda";
  if (category === "estetica") aliases = "medicina estetica";
  const haystack = `${name} ${aliases}`;
  return normalizeSearch(query).split(" ").filter(Boolean).every(term => haystack.includes(term));
}

export const serviceVisuals: Record<string, { image: string; alt: string; featured?: string }> = {
  maquillaje: { image: "noir", alt: "Inspiración de maquillaje con labios rojos", featured: "Maquillaje natural" },
  mirada: { image: "mirada", alt: "Inspiración de una mirada definida y cejas cuidadas", featured: "Lifting de pestañas" },
  unas: { image: "detail", alt: "Aplicación de esmalte rojo en una manicura", featured: "Manicura semipermanente" },
  faciales: { image: "facial-cream", alt: "Fotografía de referencia de aplicación de crema facial", featured: "Limpieza facial profunda" },
  corporales: { image: "body-cream", alt: "Fotografía de referencia de cuidado corporal con crema", featured: "Masaje de espalda" },
  novias: { image: "bride", alt: "Inspiración de maquillaje para novia", featured: "Maquillaje de novia" },
  estetica: { image: "aesthetic-man", alt: "Fotografía de referencia de cuidado estético masculino" },
};
