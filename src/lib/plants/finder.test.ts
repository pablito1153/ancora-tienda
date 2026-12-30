import { test } from "node:test";
import assert from "node:assert/strict";
import { describeAnswers, isComplete, matchPlant, parseProfile, profileError, readAnswers, recommend, type Answers, type PlantProfile } from "./finder.ts";

const zz: PlantProfile = { place: "interior", light: ["poca", "media"], water: "poco", size: ["mesa", "piso"], pets: "no" };
const cactus: PlantProfile = { place: "exterior", light: ["pleno"], water: "poco", size: ["piso"], pets: "" };
const lirio: PlantProfile = { place: "interior", light: ["media"], water: "frecuente", size: ["mesa"], pets: "no" };
const calathea: PlantProfile = { place: "interior", light: ["media"], water: "moderado", size: ["mesa"], pets: "si" };
const a: Answers = { lugar: "interior", luz: "poca", riego: "poco", mascotas: "no", tamano: "cualquiera" };

test("perfil: incompleto es null, y al guardar es error salvo que esté todo vacío", () => {
  assert.deepEqual(parseProfile(zz), zz);
  assert.equal(parseProfile(null), null);
  assert.equal(parseProfile({ ...zz, light: ["neon"] }), null);
  assert.equal(parseProfile({ ...zz, pets: "quizás" })!.pets, "");
  assert.equal(profileError({ place: "", light: [], water: "", size: [], pets: "" }), null);
  assert.equal(profileError(null), null);
  assert.equal(profileError(zz), null);
  assert.ok(profileError({ ...zz, water: "" }));
  assert.ok(profileError({ place: "", light: [], water: "", size: [], pets: "si" }));
});

test("encaja: explica por qué y no advierte nada", () => {
  const m = matchPlant(zz, a)!;
  assert.equal(m.fits, true);
  assert.deepEqual(m.reasons, ["Tolera poca luz", "Se riega poco"]);
  assert.deepEqual(m.cautions, []);
});

test("el lugar y las mascotas no se negocian; «no sé» no cuenta como apta", () => {
  assert.equal(matchPlant(cactus, a), null);
  assert.ok(matchPlant({ ...cactus, place: "ambos" }, { ...a, luz: "pleno" }));
  assert.equal(matchPlant(zz, { ...a, mascotas: "si" }), null);
  assert.equal(matchPlant({ ...zz, pets: "" }, { ...a, mascotas: "si" }), null);
  assert.ok(matchPlant({ ...zz, pets: "si" }, { ...a, mascotas: "si" })!.reasons.includes("Apta para perros y gatos"));
});

test("luz o riego: a un paso se muestra con advertencia, a dos se descarta", () => {
  assert.equal(matchPlant(calathea, a)!.fits, false);
  assert.equal(matchPlant(calathea, a)!.cautions.length, 2);
  assert.equal(matchPlant(lirio, { ...a, luz: "media" }), null);
  assert.equal(matchPlant(calathea, { ...a, luz: "pleno", riego: "moderado" }), null);
  assert.deepEqual(matchPlant(calathea, { ...a, luz: "mucha", riego: "moderado" })!.cautions, ["Prefiere un poco menos de luz"]);
});

test("quien riega de más igual puede llevarla, con aviso", () => {
  const m = matchPlant(zz, { ...a, riego: "frecuente" })!;
  assert.equal(m.fits, true);
  assert.deepEqual(m.cautions, ["Ojo con regarla de más"]);
});

test("recomienda primero las que encajan, hasta cuatro, sin las que no tienen perfil", () => {
  const list = [{ n: "cala", profile: calathea }, { n: "maceta", profile: null }, { n: "zz", profile: zz }, { n: "cactus", profile: cactus }];
  assert.deepEqual(recommend(list, a).map((r) => r.plant.n), ["zz", "cala"]);
  assert.equal(recommend(Array.from({ length: 9 }, () => ({ profile: zz })), a).length, 4);
});

test("respuestas desde la URL: corta en la primera que falta o es inválida", () => {
  const from = (o: Record<string, string>) => readAnswers((k) => o[k] ?? null);
  assert.deepEqual(from({ lugar: "interior", luz: "x", riego: "poco" }), { lugar: "interior" });
  assert.equal(isComplete(from(a)), true);
  assert.equal(isComplete(from({ lugar: "interior" })), false);
  assert.equal(describeAnswers(a), "interior, poca luz, poco riego, sin mascotas, cualquier tamaño");
});
