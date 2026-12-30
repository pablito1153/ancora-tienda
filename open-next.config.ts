import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Sin caché incremental en R2 por ahora: el catálogo se lee de Neon en cada request.
// Para activarla: crear el bucket y seguir https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({});
