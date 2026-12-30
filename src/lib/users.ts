import "server-only";
import { randomBytes, scrypt } from "node:crypto";
import { db } from "./db";
import type { StaffRole } from "./auth/roles";

/**
 * Gestión de cuentas de Neon Auth desde el panel. El alta pasa por el endpoint público de
 * registro de Neon Auth (así la cuenta queda creada como cualquier otra). La edición y la baja
 * tocan las tablas del esquema neon_auth directamente: sesiones y credenciales se borran
 * en cascada con el usuario.
 */

export type PanelUser = {
  id: string;
  name: string | null;
  email: string;
  verified: boolean;
  banned: boolean | null;
  created: Date;
  role: StaffRole | null;
};

const select = `
  select u.id, u.name, u.email, u."emailVerified" as verified, u.banned, u."createdAt" as created, s.role
  from neon_auth."user" u left join staff_roles s on s.user_id = u.id`;

export async function listUsers(): Promise<PanelUser[]> {
  const { rows } = await db.query<PanelUser>(`${select} order by u."createdAt" desc`);
  return rows;
}

export async function getUser(id: string): Promise<PanelUser | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { rows } = await db.query<PanelUser>(`${select} where u.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function countAdmins(): Promise<number> {
  const { rows } = await db.query<{ n: number }>("select count(*)::int as n from staff_roles where role = 'admin'");
  return rows[0].n;
}

/**
 * Mismo formato que Better Auth (el motor de Neon Auth): scrypt N=16384 r=16 p=1, 64 bytes,
 * guardado como "salt:clave" en hex. Si cambiara el formato, Neon Auth rechazaría el ingreso.
 */
function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 64, { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 }, (err, key) =>
      err ? reject(err) : resolve(`${salt}:${key.toString("hex")}`),
    ),
  );
}

export class UserError extends Error {}

async function emailTaken(email: string, exceptId?: string) {
  const { rowCount } = await db.query(`select 1 from neon_auth."user" where lower(email) = lower($1) and id <> coalesce($2::uuid, '00000000-0000-0000-0000-000000000000')`, [
    email,
    exceptId ?? null,
  ]);
  return !!rowCount;
}

export async function createUser(input: { name: string; email: string; password: string; role: StaffRole }, origin: string) {
  if (await emailTaken(input.email)) throw new UserError("Ya existe una cuenta con ese email.");

  const res = await fetch(`${process.env.NEON_AUTH_BASE_URL}/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ email: input.email, password: input.password, name: input.name }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("createUser: Neon Auth respondió", res.status, (await res.text()).slice(0, 300));
    throw new UserError("Neon Auth no pudo crear la cuenta. Revisá el email y la contraseña.");
  }

  const { rows } = await db.query<{ id: string }>(`select id from neon_auth."user" where lower(email) = lower($1)`, [input.email]);
  if (!rows[0]) throw new UserError("La cuenta se creó pero no se encontró. Probá de nuevo.");
  const id = rows[0].id;
  // El registro abre una sesión para la cuenta nueva; acá no hace falta.
  await db.query(`delete from neon_auth.session where "userId" = $1`, [id]);
  await db.query("insert into staff_roles (user_id, role) values ($1, $2)", [id, input.role]);
  return id;
}

export async function updateUser(
  id: string,
  input: { name: string; email: string; role: StaffRole | null; password?: string },
  opts: { keepSessionToken?: string } = {},
) {
  if (await emailTaken(input.email, id)) throw new UserError("Ya existe otra cuenta con ese email.");

  const client = await db.connect();
  try {
    await client.query("begin");
    const prev = await client.query<{ email: string }>(`select email from neon_auth."user" where id = $1 for update`, [id]);
    if (!prev.rows[0]) throw new UserError("La cuenta ya no existe.");
    const emailChanged = prev.rows[0].email.toLowerCase() !== input.email.toLowerCase();

    await client.query(
      `update neon_auth."user" set name = $2, email = $3, "emailVerified" = case when $4 then false else "emailVerified" end, "updatedAt" = now() where id = $1`,
      [id, input.name, input.email, emailChanged],
    );
    if (input.password) {
      const hash = await hashPassword(input.password);
      const upd = await client.query(
        `update neon_auth.account set password = $2, "updatedAt" = now() where "userId" = $1 and "providerId" = 'credential'`,
        [id, hash],
      );
      if (!upd.rowCount) {
        await client.query(
          `insert into neon_auth.account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
           values (gen_random_uuid(), $1, 'credential', $2, $3, now(), now())`,
          [id, id, hash],
        );
      }
    }

    if (input.role) {
      await client.query(
        "insert into staff_roles (user_id, role) values ($1, $2) on conflict (user_id) do update set role = excluded.role",
        [id, input.role],
      );
    } else {
      await client.query("delete from staff_roles where user_id = $1", [id]);
    }

    // Contraseña o email nuevos: se cierran las sesiones abiertas de esa cuenta (salvo la propia).
    if (input.password || emailChanged) {
      await client.query(`delete from neon_auth.session where "userId" = $1 and token <> coalesce($2, '')`, [id, opts.keepSessionToken ?? null]);
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}

export async function deleteUser(id: string) {
  await db.query(`delete from neon_auth."user" where id = $1`, [id]);
}
