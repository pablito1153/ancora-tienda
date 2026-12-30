import { test } from "node:test";
import assert from "node:assert/strict";
import { cheapestVariant, combinations, finalPrice, isAvailable, maxQty, normalizeOptions, pickVariant, variantLabel } from "./variants.ts";
import { computeTotals } from "./totals.ts";
import { parseSettings, validateSettings } from "./settings.ts";

test("combina las opciones y arma la etiqueta", () => {
  const c = combinations([{ name: "Tamaño", values: ["M12", "M18"] }, { name: "Maceta", values: ["Blanca", "Barro"] }]);
  assert.deepEqual(c.map(variantLabel), ["M12 · Blanca", "M12 · Barro", "M18 · Blanca", "M18 · Barro"]);
  assert.deepEqual(combinations([]).map(variantLabel), ["Único"]);
});

test("productos viejos se leen como opción Tamaño; los únicos quedan sin opciones", () => {
  const old = normalizeOptions([], [{ label: "Chica" }, { label: "Grande" }]);
  assert.deepEqual(old.options, [{ name: "Tamaño", values: ["Chica", "Grande"] }]);
  assert.deepEqual(old.variants[1].values, ["Grande"]);
  assert.deepEqual(normalizeOptions([], [{ label: "Único" }]).options, []);
  assert.equal(normalizeOptions([], [{ label: "Maceta 14" }]).options.length, 1);
  assert.equal(normalizeOptions([{ name: "Color", values: ["Rojo"] }], [{ label: "Azul", values: ["Azul"] }]).options[0].name, "Tamaño");
});

test("precio de oferta y stock", () => {
  assert.equal(finalPrice({ price: 100, salePrice: 80 }), 80);
  assert.equal(finalPrice({ price: 100, salePrice: 120 }), 100);
  assert.equal(finalPrice({ price: 100, salePrice: null }), 100);
  assert.equal(isAvailable({ stock: 0 }), false);
  assert.equal(isAvailable({ stock: null }), true);
  assert.equal(maxQty({ stock: 3 }), 3);
  assert.equal(maxQty({}), 99);
});

test("la variante más barata respeta ofertas y stock", () => {
  const vs = [{ price: 300 }, { price: 100, stock: 0 }, { price: 250, salePrice: 150 }, { price: 200 }];
  assert.equal(cheapestVariant(vs), vs[2]);
  assert.equal(cheapestVariant([{ price: 300, stock: 0 }, { price: 100, stock: 0 }]).price, 100);
});

test("al cambiar un valor conserva el resto si puede", () => {
  const vs = [{ values: ["S", "Blanca"] }, { values: ["M", "Barro"] }, { values: ["M", "Blanca"] }];
  assert.equal(pickVariant(vs, ["S", "Blanca"], 0, "M"), vs[2]);
  assert.equal(pickVariant(vs, ["M", "Barro"], 0, "S"), vs[0]);
  assert.equal(pickVariant(vs, ["S", "Blanca"], 0, "L"), undefined);
});

test("totales: ajuste sobre productos, envío aparte", () => {
  assert.deepEqual(computeTotals(1000), { subtotal: 1000, adjust: 0, delivery: null, total: 1000 });
  assert.deepEqual(computeTotals(1000, { adjustPct: -10 }, { price: 200, freeFrom: null }), { subtotal: 1000, adjust: -100, delivery: 200, total: 1100 });
  assert.equal(computeTotals(1000, null, { price: 200, freeFrom: 1000 }).total, 1000);
  assert.equal(computeTotals(1000, null, { price: null, freeFrom: 2000 }).delivery, null);
});

test("ajustes: defaults válidos y validación", () => {
  const d = parseSettings(null);
  assert.equal(validateSettings(d), null);
  assert.equal(parseSettings({ tagline: "Hola", phone: 3 }).tagline, "Hola");
  assert.equal(parseSettings({ phone: 3 }).phone, d.phone);
  assert.ok(validateSettings({ ...d, whatsapp: "+54 9" }));
  assert.ok(validateSettings({ ...d, shopTitle: " " }));
});
