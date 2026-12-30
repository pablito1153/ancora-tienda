# Ancora

Tienda online y panel de administración para un vivero.

**Sitio online:** https://grupoancora.com.ar

## Funcionalidades

**Tienda**
- Catálogo por categorías, con variantes, precios de oferta y carrito.
- Checkout con medios de pago, descuentos o recargos y formas de entrega. El pedido se termina de coordinar por WhatsApp.
- **Encontrá tu planta:** cinco preguntas sobre la casa y hasta cuatro plantas recomendadas, con el motivo de cada una.

**Panel**
- Productos, categorías, stock, pedidos, medios de pago y formas de entrega.
- Estadísticas de pedidos y visitas.
- Portada configurable: textos, fotos, orden y visibilidad de las secciones.
- Usuarios con permisos según el rol.

## Decisiones técnicas

- **Los precios se calculan en el servidor.** El pedido se guarda en una transacción con los valores de la base, nunca con los que manda el navegador.
- **Funciona en Vercel y en Cloudflare Workers.** La conexión a Postgres se adapta: un pool compartido en Node y uno por request en Workers.
- **Las fotos se comprimen a WebP en el navegador** antes de subirlas, con un codificador WebAssembly para los que no saben generarlo.
- **La lógica de negocio está separada de la interfaz** (totales, variantes, recomendador) y tiene tests.

## Tecnologías

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL y Auth en Neon · OpenNext · Vercel · Cloudflare Workers

## Correrlo localmente

Crear `.env.local` con `DATABASE_URL`, `NEON_AUTH_BASE_URL` y `NEON_AUTH_COOKIE_SECRET`. Después:

```bash
npm install
node --env-file=.env.local scripts/setup-db.mts
npm run dev
```

`setup-db` crea las tablas y carga el catálogo inicial solo si la base está vacía.

```bash
npm test       # lógica de tienda, portada y recomendador
npm run lint
```

## Derechos

El código se publica como muestra de trabajo. La marca, los textos y las imágenes no se pueden reutilizar sin permiso.
