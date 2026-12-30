import { test } from "node:test";
import assert from "node:assert/strict";
import { moveItem } from "./list.ts";

test("mueve un elemento un lugar sin tocar la lista original", () => {
  const list = ["a", "b", "c"];
  assert.deepEqual(moveItem(list, 2, -1), ["a", "c", "b"]);
  assert.deepEqual(list, ["a", "b", "c"]);
});

test("en los bordes no cambia nada", () => {
  assert.deepEqual(moveItem(["a", "b"], 0, -1), ["a", "b"]);
  assert.deepEqual(moveItem(["a", "b"], 1, 1), ["a", "b"]);
});
