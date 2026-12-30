"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireStaff } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { parseSettings, validateSettings, type Settings } from "@/lib/shop/settings";
import type { SaveState } from "../ventas/actions";

export async function saveSettings(_prev: SaveState, f: FormData): Promise<SaveState> {
  await requireStaff();
  let raw: unknown;
  try {
    raw = JSON.parse(String(f.get("data")));
  } catch {
    return { error: "No se pudo leer el formulario. Recargá la página." };
  }
  const data = Object.fromEntries(Object.entries(parseSettings(raw)).map(([k, v]) => [k, v.trim()])) as Settings;
  data.whatsapp = data.whatsapp.replace(/[\s+()-]/g, "");
  const error = validateSettings(data);
  if (error) return { error };
  try {
    await db.query(
      "insert into settings (id, data) values (1, $1) on conflict (id) do update set data = excluded.data, updated_at = now()",
      [JSON.stringify(data)],
    );
  } catch (e) {
    console.error("saveSettings falló", e);
    return { error: "No se pudo guardar. Probá de nuevo." };
  }
  updateTag("shop");
  revalidatePath("/admin/ajustes");
  return { savedAt: Date.now() };
}
