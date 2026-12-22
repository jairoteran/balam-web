import type { BalamService } from "./services";

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/polygel/g, "poligel").replace(/softgel/g, "soft gel")
    .replace(/semi[ -]+permanente/g, "semipermanente").replace(/[^a-z0-9]+/g, " ").trim();
}

const categoryTerms: Record<string, string> = {
  maquillaje: "maquillaje makeup",
  faciales: "cuidado facial faciales rostro cosmetologia",
  corporales: "cuidado corporal corporales cuerpo",
  novias: "novia novias boda matrimonio",
  estetica: "medicina estetica",
};

const synonyms: [RegExp, string][] = [
  [/botox/, "toxina botulinica"],
  [/dermapen/, "microneedling microagujas"],
  [/rinomodelacion/, "nariz"],
  [/antiage/, "antiedad anti edad"],
  [/caballeros/, "hombre hombres masculina barba"],
  [/depilacion/, "depilar"],
  [/lifting/, "curvatura"],
  [/masaje/, "masajes"],
  [/graduacion/, "grado"],
  [/melasma/, "manchas"],
];

export function matchesService(service: Pick<BalamService, "name">, category: string, query: string) {
  const name = normalizeSearch(service.name);
  let aliases = categoryTerms[category] || "";
  if (category === "mirada") aliases = /ceja|henna|depilacion/.test(name) ? "cejas ceja brows" : "pestanas pestana lashes";
  if (category === "unas") aliases = name.includes("pedicura") ? "pies pedicure" : "manos unas manicura manicure";
  for (const [pattern, words] of synonyms) {
    if (pattern.test(name)) aliases += " " + words;
  }
  const haystack = `${name} ${aliases}`;
  const normalized = normalizeSearch(query);
  if (/^(cejas( y)? pestanas|pestanas( y)? cejas)$/.test(normalized)) return category === "mirada";
  const terms = normalized.split(" ").filter(Boolean);
  const keywords = terms.filter(term => !["a", "de", "del", "la", "las", "el", "los", "con", "para", "y"].includes(term));
  return (keywords.length ? keywords : terms).every(term => haystack.includes(term));
}
