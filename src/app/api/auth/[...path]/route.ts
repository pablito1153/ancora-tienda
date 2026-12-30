import { getAuth } from "@/lib/auth/server";

type Handlers = ReturnType<ReturnType<typeof getAuth>["handler"]>;
type Ctx = Parameters<Handlers["GET"]>[1];

// Handlers perezosos: ver getAuth() en lib/auth/server.ts.
const forward =
  (method: keyof Handlers) =>
  (request: Request, ctx: Ctx) =>
    getAuth().handler()[method](request, ctx);

export const GET = forward("GET");
export const POST = forward("POST");
export const PUT = forward("PUT");
export const DELETE = forward("DELETE");
export const PATCH = forward("PATCH");
