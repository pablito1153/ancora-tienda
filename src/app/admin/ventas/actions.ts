"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/admin";
import { db } from "@/lib/db";

export type SaveState = { error?: string; savedAt?: number } | undefined;

const MAX = 12;
const text = (x: unknown) => String(x ?? "").trim();
/** "" → null; "1.500" → 1500; inválido → NaN. */
const money = (x: unknown): number | null => {
  const s = text(x).replace(/[.\s$]/g, "");
  if (!s) return null;
  return /^\d{1,9}$/.test(s) ? Number(s) : NaN;
};

function readItems(f: FormData): Record<string, unknown>[] | null {
  try {
    const raw = JSON.parse(String(f.get("items")));
    return Array.isArray(raw) && raw.length <= MAX && raw.every((x) => x && typeof x === "object") ? raw : null;
  } catch {
    return null;
  }
}

/** Reemplaza la lista entera: actualiza las filas con id, crea las nuevas y borra las que ya no están. */
async function replaceAll(table: "payment_methods" | "delivery_methods", cols: string[], rows: { id: number | null; values: unknown[] }[]) {
  const client = await db.connect();
  try {
    await client.query("begin");
    await client.query(`delete from ${table} where not (id = any($1::int[]))`, [rows.flatMap((r) => r.id ?? [])]);
    for (const [sort, r] of rows.entries()) {
      const values = [...r.values, sort];
      const all = [...cols, "sort"];
      if (r.id) {
        await client.query(`update ${table} set ${all.map((c, i) => `${c} = $${i + 2}`).join(", ")} where id = $1`, [r.id, ...values]);
      } else {
        await client.query(`insert into ${table} (${all.join(", ")}) values (${all.map((_, i) => `$${i + 1}`).join(", ")})`, values);
      }
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}

async function save(...args: Parameters<typeof replaceAll>): Promise<SaveState> {
  try {
    await replaceAll(...args);
  } catch (e) {
    console.error(`No se pudo guardar ${args[0]}`, e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  }
  updateTag("shop");
  revalidatePath("/admin/ventas");
  return { savedAt: Date.now() };
}

const rowId = (x: unknown) => (Number.isInteger(x) && Number(x) > 0 ? Number(x) : null);
const checkTexts = (name: string, description: string) =>
  !name ? "Todas las filas necesitan un nombre." : name.length > 60 || description.length > 200 ? `«${name.slice(0, 30)}» tiene un texto demasiado largo.` : null;

export async function savePayments(_prev: SaveState, f: FormData): Promise<SaveState> {
  await requireStaff();
  const items = readItems(f);
  if (!items) return { error: `Se pueden cargar hasta ${MAX}.` };
  const rows = [];
  for (const it of items) {
    const name = text(it.name);
    const description = text(it.description);
    const bad = checkTexts(name, description);
    if (bad) return { error: bad };
    const pct = Number(text(it.pct) || 0);
    if (!Number.isInteger(pct) || pct < 0 || pct > 100) return { error: `El porcentaje de «${name}» tiene que ser un número entero de 0 a 100.` };
    rows.push({ id: rowId(it.id), values: [name, description, it.kind === "discount" ? -pct : pct, it.active === true] });
  }
  return save("payment_methods", ["name", "description", "adjust_pct", "active"], rows);
}

export async function saveDeliveries(_prev: SaveState, f: FormData): Promise<SaveState> {
  await requireStaff();
  const items = readItems(f);
  if (!items) return { error: `Se pueden cargar hasta ${MAX}.` };
  const rows = [];
  for (const it of items) {
    const name = text(it.name);
    const description = text(it.description);
    const bad = checkTexts(name, description);
    if (bad) return { error: bad };
    const price = it.cost === "free" ? 0 : it.cost === "fixed" ? money(it.price) : null;
    const freeFrom = it.cost === "free" ? null : money(it.freeFrom);
    if (Number.isNaN(price) || (it.cost === "fixed" && !price)) return { error: `Ingresá el costo de «${name}».` };
    if (Number.isNaN(freeFrom)) return { error: `Revisá el monto de envío gratis de «${name}».` };
    rows.push({ id: rowId(it.id), values: [name, description, price, freeFrom, it.needsAddress === true, it.active === true] });
  }
  if (!rows.some((r) => r.values[5] === true)) return { error: "Tiene que quedar al menos una forma de entrega visible." };
  return save("delivery_methods", ["name", "description", "price", "free_from", "needs_address", "active"], rows);
}
