import "server-only";
import { db } from "./db";

/** Cuenta una visita a la ficha de un producto (una fila por producto y día). */
export async function recordView(slug: string) {
  try {
    await db.query(
      `insert into product_views (product_slug, day, views) values ($1, current_date, 1)
       on conflict (product_slug, day) do update set views = product_views.views + 1`,
      [slug],
    );
  } catch (e) {
    console.error("recordView falló", e);
  }
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

export async function getDashboard() {
  const [totals, perDay, topSold, topViewed, byCategory, recent] = await Promise.all([
    db.query<{
      orders: number;
      cartValue: number;
      orders30: number;
      cartValue30: number;
      views30: number;
      products: number;
      active: number;
    }>(`
      select
        (select count(*)::int from orders) as orders,
        (select coalesce(sum(total),0)::int from orders) as "cartValue",
        (select count(*)::int from orders where created_at >= now() - interval '30 days') as orders30,
        (select coalesce(sum(total),0)::int from orders where created_at >= now() - interval '30 days') as "cartValue30",
        (select coalesce(sum(views),0)::int from product_views where day >= current_date - 29) as views30,
        (select count(*)::int from products) as products,
        (select count(*)::int from products where active) as active`),
    db.query<{ day: string; orders: number }>(`
      select to_char(d, 'YYYY-MM-DD') as day, count(o.id)::int as orders
      from generate_series(current_date - 13, current_date, interval '1 day') d
      left join orders o on o.created_at::date = d::date
      group by d order by d`),
    db.query<{ name: string; units: number }>(`
      select product_name as name, sum(qty)::int as units
      from order_items group by product_name order by units desc, name limit 5`),
    db.query<{ name: string; views: number }>(`
      select p.name, sum(v.views)::int as views
      from product_views v join products p on p.slug = v.product_slug
      where v.day >= current_date - 29
      group by p.name order by views desc, p.name limit 5`),
    db.query<{ name: string; n: number }>(`
      select c.name, count(p.slug)::int as n
      from categories c left join products p on p.category_id = c.id
      group by c.id, c.name, c.sort order by c.sort`),
    db.query<{ id: number; created_at: Date; customer_name: string; delivery: string; total: number; status: string }>(`
      select id, created_at, customer_name, delivery, total, status
      from orders order by created_at desc limit 8`),
  ]);

  return {
    totals: totals.rows[0],
    perDay: perDay.rows,
    topSold: topSold.rows,
    topViewed: topViewed.rows,
    byCategory: byCategory.rows,
    recent: recent.rows,
  };
}
