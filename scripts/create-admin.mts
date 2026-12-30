// Uso: node --env-file=.env.local scripts/create-admin.mts <email> <contraseña> [total|admin|soporte] [nombre]
// Crea la cuenta en Neon Auth y le da acceso al panel con el rol indicado (admin por defecto).
// Sirve para la primera cuenta; las demás se crean desde el panel, en Usuarios.
import pg from "pg";

const [email, password, role = "admin", name = "Administración"] = process.argv.slice(2);
if (!email || !password || !["total", "admin", "soporte"].includes(role)) {
  console.error("Uso: node --env-file=.env.local scripts/create-admin.mts <email> <contraseña> [total|admin|soporte] [nombre]");
  process.exit(1);
}
const base = process.env.NEON_AUTH_BASE_URL;
if (!base) throw new Error("Falta NEON_AUTH_BASE_URL");

const res = await fetch(`${base}/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: process.env.SITE_ORIGIN ?? "http://localhost:3000" },
  body: JSON.stringify({ email, password, name }),
});
if (!res.ok) {
  console.error(res.status, (await res.text()).slice(0, 300));
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
await pool.query(
  `insert into staff_roles (user_id, role) select id, $2 from neon_auth."user" where lower(email) = lower($1)
   on conflict (user_id) do update set role = excluded.role`,
  [email, role],
);
await pool.end();
console.log(`Cuenta creada con rol ${role}.`);
