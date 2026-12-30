import { test } from "node:test";
import assert from "node:assert/strict";
import { splitEmphasis } from "./emphasis.ts";

test("las palabras entre asteriscos van en itálica", () => {
  assert.deepEqual(splitEmphasis("Un lugar *echan raíces*."), [
    { text: "Un lugar ", em: false },
    { text: "echan raíces", em: true },
    { text: ".", em: false },
  ]);
});

test("un asterisco suelto se muestra literal", () => {
  assert.deepEqual(splitEmphasis("2 * 3"), [{ text: "2 * 3", em: false }]);
});

test("texto vacío no genera segmentos", () => {
  assert.deepEqual(splitEmphasis(""), []);
});
