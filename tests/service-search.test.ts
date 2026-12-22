import assert from "node:assert/strict";
import test from "node:test";
import { allCategories, categories } from "../src/components/balam/services";
import { matchesService, normalizeSearch } from "../src/components/balam/service-search";
import { getServiceTeaser } from "../src/components/balam/service-descriptions";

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

test("category names and common client terms find the right services", () => {
  const matches = (query: string) => categories.flatMap(group =>
    group.services.filter(service => matchesService(service, group.id, query)).map(service => service.name)
  );
  for (const group of categories) {
    for (const service of group.services) {
      assert.ok(matches(group.name).includes(service.name), service.name);
      assert.ok(matches(service.name).includes(service.name), service.name);
      const teaser = getServiceTeaser(service.name);
      assert.ok(teaser.length <= 100 && teaser.endsWith(".") && !teaser.includes("$"), service.name);
    }
  }
  assert.deepEqual(matches("bótox"), matches("toxina botulínica"));
  assert.equal(matches("bótox").length, 2);
  assert.deepEqual(matches("masajes de espalda"), ["Masaje de espalda"]);
  assert.deepEqual(matches("microagujas"), ["Principio activo + Dermapen"]);
  assert.deepEqual(matches("limpieza para hombres"), ["Limpieza equilibrante para caballeros"]);
  assert.deepEqual(matches("pedicura"), []);
});
