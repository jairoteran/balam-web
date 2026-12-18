import assert from "node:assert/strict";
import test from "node:test";
import { allCategories, categories } from "../src/components/balam/services";
import { matchesService, normalizeSearch } from "../src/components/balam/service-search";
const find = (name: string) => allCategories.flatMap(group => group.services.map(service => ({ service, category: group.id }))).find(item => item.service.name === name)!;
test("search handles accents, common material spellings and word order", () => {
  assert.equal(normalizeSearch("  UÑAS, Polygel  "), "unas poligel");
  for (const [name, queries] of [
    ["Soft gel", ["Softgel", "soft gel", "uñas softgel"]],
    ["Poligel", ["POLYGEL", "poligel uñas"]],
    ["Manicura semipermanente", ["semi permanente", "semipermanente"]],
    ["Lifting de pestañas", ["pestanas lifting", "lifting pestañas"]],
  ] as const) {
    const item = find(name);
    for (const query of queries) assert.equal(matchesService(item.service, item.category, query), true, `${name}: ${query}`);
  }
});
test("brow search does not include lash services or vice versa", () => {
  const brow = find("Laminado de cejas"), lash = find("Extensiones clásicas");
  assert.equal(matchesService(brow.service, brow.category, "pestañas"), false);
  assert.equal(matchesService(lash.service, lash.category, "cejas"), false);
  assert.equal(matchesService(brow.service, brow.category, "cejas"), true);
  assert.equal(matchesService(lash.service, lash.category, "pestañas"), true);
});
test("empty query includes the complete catalogue; unknown query includes none", () => {
  const all = categories.flatMap(group => group.services.map(service => ({ service, group })));
  assert.equal(all.filter(item => matchesService(item.service, item.group.id, "")).length, 57);
  assert.equal(all.filter(item => matchesService(item.service, item.group.id, "zzzinexistente")).length, 0);
});
