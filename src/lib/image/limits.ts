export const MAX_IMAGE_SIDE = 2000;
export const WEBP_QUALITY = 70;
export const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024; // Vercel limita el cuerpo de la request a 4,5 MB
/** Medida final: el lado más largo queda en `max` como mucho; nunca agranda. */
export function fitSize(w: number, h: number, max = MAX_IMAGE_SIDE) {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) };
}
