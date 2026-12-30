import { db } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Fotos subidas desde el panel. El id es un UUID que nunca cambia de contenido,
// así que se pueden cachear para siempre.
export async function GET(_req: Request, ctx: RouteContext<"/img/[id]">) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });
  const { rows } = await db.query<{ content_type: string; data: Buffer }>(
    "select content_type, data from images where id = $1",
    [id],
  );
  if (!rows[0]) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].data), {
    headers: {
      "Content-Type": rows[0].content_type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
