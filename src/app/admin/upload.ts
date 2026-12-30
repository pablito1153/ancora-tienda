import { compressImage } from "@/lib/image/compress";
import { uploadImage } from "./actions";

/** Comprime en el navegador y sube. Nunca lanza: devuelve la ruta o el mensaje de error. */
export async function compressAndUpload(file: File): Promise<{ url?: string; error?: string }> {
  try {
    const fd = new FormData();
    fd.set("file", await compressImage(file));
    return await uploadImage(fd);
  } catch (e) {
    console.error("No se pudo subir la imagen", e);
    return { error: e instanceof Error && /imagen/.test(e.message) ? e.message : "No se pudo subir la imagen. Probá de nuevo." };
  }
}
