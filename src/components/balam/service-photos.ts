import { serviceVisuals } from "./service-search";

// Inspiration photographs illustrate the area of care, not a verified technique or BALAM result.
export function servicePhoto(name: string, categoryId: string) {
  let image = serviceVisuals[categoryId].image;
  const title = name.toLocaleLowerCase("es");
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
