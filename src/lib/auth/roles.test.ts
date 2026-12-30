import { test } from "node:test";
import assert from "node:assert/strict";
import { canManageRole, canSeeSales, roleLabel, ROLES, type StaffRole } from "./roles.ts";

const targets: (StaffRole | null)[] = ["admin", "total", "soporte", null];
const manageable = (viewer: StaffRole) => targets.filter((t) => canManageRole(viewer, t));

test("Administración gestiona todas las cuentas, también la de mantenimiento", () => {
  assert.deepEqual(manageable("admin"), targets);
});

test("solo Administración gestiona cuentas de Administración", () => {
  assert.deepEqual(manageable("total"), ["total", "soporte", null]);
  assert.deepEqual(manageable("soporte"), ["soporte", null]);
});

test("quien no ve ventas no puede gestionar una cuenta que sí las ve", () => {
  for (const { value } of ROLES.filter((r) => !canSeeSales(r.value)))
    for (const t of ROLES.filter((r) => canSeeSales(r.value))) assert.equal(canManageRole(value, t.value), false);
});

test("cada rol se muestra con un nombre distinto y mantenimiento dice de quién es", () => {
  assert.equal(new Set(ROLES.map((r) => r.label)).size, ROLES.length);
  assert.match(roleLabel("total"), /Mantenimiento.*Trioni/);
});
