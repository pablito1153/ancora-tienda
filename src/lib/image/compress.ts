import { fitSize, MAX_IMAGE_BYTES, MAX_IMAGE_SIDE, WEBP_QUALITY } from "./limits";

/** Decodifica respetando la rotación con la que se sacó la foto. */
async function decode(file: Blob): Promise<{ source: CanvasImageSource; w: number; h: number; close: () => void }> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close() };
  } catch {
    // Algunos navegadores abren ciertos formatos (HEIC en Safari) solo a través de <img>.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { source: img, w: img.naturalWidth, h: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  }
}

async function encode(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Promise<Blob> {
  const native = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", WEBP_QUALITY / 100));
  if (native?.type === "image/webp") return native;
  // Safari no sabe escribir WebP (devuelve PNG): se usa el codificador oficial en WebAssembly, que se baja solo en ese caso.
  const { default: encodeWebp } = await import("@jsquash/webp/encode");
  const buf = await encodeWebp(ctx.getImageData(0, 0, canvas.width, canvas.height), { quality: WEBP_QUALITY });
  return new Blob([buf], { type: "image/webp" });
}

/**
 * Convierte una foto de cualquier tamaño a WebP al 70 %, con 2000 px de lado como máximo y
 * conservando la transparencia. Corre en el navegador: así el original nunca viaja ni choca
 * con el límite de 4,5 MB por envío de Vercel.
 */
export async function compressImage(file: File): Promise<File> {
  let img;
  try {
    img = await decode(file);
  } catch {
    throw new Error("No se pudo abrir la imagen. Probá con una foto JPG, PNG o WebP.");
  }
  try {
    for (let side = MAX_IMAGE_SIDE; side >= 500; side = Math.round(side * 0.75)) {
      const canvas = document.createElement("canvas");
      Object.assign(canvas, fitSize(img.w, img.h, side));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("El navegador no pudo procesar la imagen.");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
      const blob = await encode(canvas, ctx);
      if (blob.size <= MAX_IMAGE_BYTES) return new File([blob], "foto.webp", { type: "image/webp" });
    }
    throw new Error("No se pudo achicar lo suficiente la imagen. Probá con otra.");
  } finally {
    img.close();
  }
}
