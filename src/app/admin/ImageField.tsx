"use client";

import { useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { compressAndUpload } from "./upload";

/**
 * Imagen con vista previa, botón para subir una nueva y la ruta editable a mano.
 * `cutout`: la vista previa va sobre un fondo a cuadros, para ver si el recorte es transparente.
 */
export default function ImageField({
  label,
  hint,
  value,
  onChange,
  cutout = false,
  aspect = "aspect-[4/3]",
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
  cutout?: boolean;
  aspect?: string;
}) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError("");
    const res = await compressAndUpload(file);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    if (res.error) setError(res.error);
    else if (res.url) onChange(res.url);
  };

  return (
    <div>
      <span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-ink/75">{label}</span>
      <div className="flex flex-wrap items-start gap-4">
        <div
          className={`relative w-36 shrink-0 overflow-hidden rounded-2xl border border-forest/15 ${aspect} ${
            cutout ? "bg-[repeating-conic-gradient(#e9e4d8_0%_25%,#f7f4ec_0%_50%)] bg-[length:16px_16px]" : "bg-sage-soft"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- vista previa de una ruta cualquiera, sin optimizar */}
          {value && <img src={value} alt="" className={`absolute inset-0 h-full w-full ${cutout ? "object-contain" : "object-cover"}`} />}
        </div>
        <div className="min-w-0 flex-1 basis-48 space-y-2">
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-full border border-forest px-5 text-sm text-forest transition hover:bg-forest hover:text-paper has-[:disabled]:opacity-60">
            <Upload size={15} aria-hidden /> {uploading ? "Subiendo…" : "Subir imagen"}
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          <label htmlFor={id} className="sr-only">
            Ruta de la imagen ({label})
          </label>
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder="/img/…"
            className="min-h-11 w-full rounded-2xl border border-forest/15 bg-paper px-4 text-sm text-ink/80 outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/20"
          />
          {hint && <p className="text-xs text-ink/75">{hint}</p>}
          <p role="alert" className="text-xs text-clay-ink">
            {error}
          </p>
        </div>
      </div>
    </div>
  );
}
