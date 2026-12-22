export const specialtyPhotos: Record<string, { image: string; position: string }> = {
  estetica: { image: "aesthetic", position: "50% 51%" },
  faciales: { image: "skin", position: "50% 43%" },
  corporales: { image: "body-massage", position: "50% 45%" },
  mirada: { image: "mirada", position: "50% 35%" },
  novias: { image: "bride", position: "50% 22%" },
  maquillaje: { image: "campaign", position: "50% 32%" },
  unas: { image: "detail", position: "50% 50%" },
};

const positions: Record<string, string> = {
  face: "50% 87%", bride: "50% 18%", campaign: "50% 30%", beauty: "50% 19%",
  "aesthetic-man": "72% 50%", "aesthetic-profile": "32% 50%", "aesthetic-woman": "42% 50%",
  "skin-man": "68% 50%", lashes: "64% 50%", "facial-cream": "54% 50%",
};

// Inspiration photographs illustrate the area of care, not a verified technique or BALAM result.
export function servicePhoto(name: string, categoryId: string) {
  let image = specialtyPhotos[categoryId].image;
  const title = name.toLocaleLowerCase("es");
  if (categoryId === "estetica") {
    if (/dermapen|exosomas|nctf/.test(title)) image = title.includes("dermapen") ? "aesthetic-needling" : title.includes("exosomas") ? "facial-serum" : "skin-fresh";
    else if (/rinomodelación/.test(title)) image = "aesthetic-profile";
    else if (/botox/.test(title)) image = title.includes("full") ? "skin-male-care" : "aesthetic-profile";
    else if (/hilos/.test(title)) image = title.includes("redensificación") ? "aesthetic" : "aesthetic-man";
    else if (/radiesse/.test(title)) image = "aesthetic-woman";
    else image = title.includes("armonización") ? "aesthetic" : "aesthetic-profile";
  }
  if (categoryId === "faciales") {
    if (/caballeros/.test(title)) image = "skin-man";
    else if (/hidratación/.test(title)) image = "facial-cream";
    else if (/limpieza/.test(title)) image = "skin-clean";
    else if (/antiage/.test(title)) image = "facial-serum";
    else if (/melasma/.test(title)) image = "skin";
    else if (/acné/.test(title)) image = "skin-fresh";
    else image = title.includes("drenaje") ? "aesthetic" : "mirada";
  }
  if (categoryId === "corporales") {
    if (/piedras/.test(title)) image = "body-stones";
    else if (/reafirmación|estrías/.test(title)) image = "body-cream";
    else if (/reductor|drenaje/.test(title)) image = "body-massage";
    else if (/espalda|quiromasaje/.test(title)) image = "body-massage";
    else image = "body";
  }
  if (categoryId === "unas") {
    if (title.includes("pedicura")) image = title.includes("semipermanente") ? "pedicure-polish" : "pedicure";
    else if (title.includes("escultórica")) image = "nails-art";
    else if (title.includes("acrílica")) image = "nails-red";
    else if (title.includes("poligel")) image = "nails-shape";
    else if (title.includes("soft")) image = "nails-file";
    else if (title.includes("limpieza")) image = "nails-care";
    else image = title.includes("tradicional") ? "detail" : "nails-polish";
  }
  if (categoryId === "mirada") {
    if (/clásicas|retiro|punto a punto|lifting de/.test(title)) image = "lashes";
    else if (/volumen|henna|rímel/.test(title)) image = "campaign";
    else if (/tendencia|diseño/.test(title)) image = "beauty";
    else if (/mantenimiento|navaja/.test(title)) image = "face";
    else if (/hilo/.test(title)) image = "skin-fresh";
  }
  if (categoryId === "maquillaje") {
    if (/natural/.test(title)) image = "face";
    else if (/glam/.test(title) && !title.includes("full")) image = "noir";
    else if (/premium/.test(title)) image = "mirada";
    else if (/graduación/.test(title)) image = "editorial";
    else if (/social|cumpleaños/.test(title)) image = "beauty";
  }
  if (categoryId === "novias") {
    if (title.includes("prueba")) image = "face";
    else if (title.includes("peinado")) image = "editorial";
    else if (title.includes("duración")) image = "mirada";
  }
  return { image, position: positions[image] ?? "50% 50%", alt: `Fotografía de inspiración para ${name.toLocaleLowerCase("es")}` };
}
