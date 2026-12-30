import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SECTIONS,
  SECTION_ORDER,
  parseSection,
  sortSections,
  moveSection,
  resolveFavorites,
  archHref,
  imageError,
  type SectionState,
} from "./sections.ts";

const rows = (): SectionState[] =>
  SECTION_ORDER.map((id, i) => ({ id, sort: i, visible: true, data: SECTIONS[id].defaults }) as SectionState);
const ids = (r: SectionState[]) => r.map((s) => s.id);

test("datos vacíos caen a los valores por defecto", () => {
  assert.deepEqual(parseSection("hero", {}), SECTIONS.hero.defaults);
  assert.deepEqual(parseSection("banner", null), SECTIONS.banner.defaults);
});

test("datos parciales se completan campo por campo, también los arcos", () => {
  const d = parseSection("hero", { titleLine1: "Hola", arches: [{ label: "X" }] });
  assert.equal(d.titleLine1, "Hola");
  assert.equal(d.arches.length, 3);
  assert.equal(d.arches[0].label, "X");
  assert.equal(d.arches[0].image, SECTIONS.hero.defaults.arches[0].image);
  assert.deepEqual(d.arches[2], SECTIONS.hero.defaults.arches[2]);
});

test("un campo con tipo equivocado cae al default", () => {
  assert.deepEqual(parseSection("favoritas", { slugs: "nope" }).slugs, SECTIONS.favoritas.defaults.slugs);
});

test("los defaults de cada sección son válidos (favoritas, con al menos un producto)", () => {
  for (const id of SECTION_ORDER) {
    const d = id === "favoritas" ? { ...SECTIONS.favoritas.defaults, slugs: ["monstera-deliciosa"] } : SECTIONS[id].defaults;
    assert.equal(SECTIONS[id].validate(d as never), null, id);
  }
});

test("favoritas exige entre 1 y 8 productos", () => {
  const d = SECTIONS.favoritas.defaults;
  assert.notEqual(SECTIONS.favoritas.validate({ ...d, slugs: [] }), null);
  assert.notEqual(SECTIONS.favoritas.validate({ ...d, slugs: Array.from({ length: 9 }, (_, i) => `p${i}`) }), null);
});

test("título vacío o demasiado largo es inválido", () => {
  const d = SECTIONS.hero.defaults;
  assert.notEqual(SECTIONS.hero.validate({ ...d, titleLine1: "" }), null);
  assert.notEqual(SECTIONS.banner.validate({ ...SECTIONS.banner.defaults, title: "x".repeat(91) }), null);
});

test("mover una sección cambia su lugar", () => {
  assert.deepEqual(ids(moveSection(rows(), "favoritas", -1)), ["hero", "categorias", "favoritas", "recomendador", "vivero", "banner"]);
});

test("nada pasa por encima del hero ni se mueve fuera de los bordes", () => {
  assert.deepEqual(ids(moveSection(rows(), "categorias", -1)), SECTION_ORDER);
  assert.deepEqual(ids(moveSection(rows(), "banner", 1)), SECTION_ORDER);
  assert.deepEqual(ids(moveSection(rows(), "hero", 1)), SECTION_ORDER);
});

test("mover renumera el orden de 0 en adelante", () => {
  assert.deepEqual(moveSection(rows(), "banner", -1).map((s) => s.sort), [0, 1, 2, 3, 4, 5]);
});

test("sortSections pone el hero primero y completa las secciones faltantes", () => {
  const r = sortSections([{ id: "banner", sort: 0, visible: false, data: SECTIONS.banner.defaults }]);
  assert.equal(r.length, SECTION_ORDER.length);
  assert.equal(r[0].id, "hero");
  assert.equal(r.find((s) => s.id === "banner")!.visible, false);
});

test("favoritas respeta el orden elegido y descarta productos que ya no están", () => {
  const out = resolveFavorites(["b", "x", "a"], [{ slug: "a" }, { slug: "b" }]);
  assert.deepEqual(out.map((p) => p.slug), ["b", "a"]);
});

test("favoritas corta en 8", () => {
  const products = Array.from({ length: 10 }, (_, i) => ({ slug: `p${i}` }));
  assert.equal(resolveFavorites(products.map((p) => p.slug), products).length, 8);
});

test("el arco de un producto borrado lleva a la tienda", () => {
  assert.equal(archHref("zz", new Set(["zz"])), "/producto/zz");
  assert.equal(archHref("gone", new Set()), "/tienda");
});

test("una imagen externa (https) es inválida: next/image no la permite y rompería el inicio", () => {
  assert.notEqual(SECTIONS.banner.validate({ ...SECTIONS.banner.defaults, image: "https://example.com/x.jpg" }), null);
  const hero = SECTIONS.hero.defaults;
  const arches = hero.arches.map((a, i) => (i === 1 ? { ...a, image: "https://example.com/p.png" } : a)) as typeof hero.arches;
  assert.notEqual(SECTIONS.hero.validate({ ...hero, arches }), null);
});

test("imageError: vacía o externa es error, ruta del sitio está bien", () => {
  assert.notEqual(imageError("", "Interior"), null);
  assert.notEqual(imageError("https://example.com/a.jpg", "Interior"), null);
  assert.equal(imageError("/img/abc", "Interior"), null);
});
