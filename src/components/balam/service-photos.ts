import { serviceVisuals } from "./service-search";

// Inspiration photographs illustrate the area of care, not a verified technique or BALAM result.
export function servicePhoto(name: string, categoryId: string) {
  let image = serviceVisuals[categoryId].image;
  const title = name.toLocaleLowerCase("es");
  if (categoryId === "estetica") {
    if (/dermapen|exosomas|nctf/.test(title)) image = title.includes("dermapen") ? "aesthetic-needling" : title.includes("exosomas") ? "facial-serum" : "aesthetic-man";
    else if (/rinomodelación/.test(title)) image = "aesthetic-profile";
    else if (/botox/.test(title)) image = title.includes("full") ? "aesthetic-woman" : "aesthetic-profile";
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
    else if (/estrías|reafirmación|anticelulitis/.test(title)) image = "body-cream";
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
  if (categoryId === "mirada" && /extensiones|punto a punto|efectos/.test(title)) image = "lashes";
  if (categoryId === "maquillaje") {
    if (/natural/.test(title)) image = "face";
    else if (/full|artístico|reina/.test(title)) image = "campaign";
    else if (/social|graduación|cumpleaños/.test(title)) image = "beauty";
  }
  if (categoryId === "novias" && title.includes("prueba")) image = "face";
  return { image, alt: `Fotografía de inspiración para ${name.toLocaleLowerCase("es")}` };
}
