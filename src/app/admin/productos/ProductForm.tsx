"use client";

import Link from "next/link";
import { useActionState, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Trash2, Upload, X } from "lucide-react";
import type { Category, Product } from "@/data/products";
import { moveItem } from "@/lib/home/list";
import { fieldCls as field, labelCls as label } from "../inicio/forms/ui";
import { saveProduct } from "../actions";
import { compressAndUpload } from "../upload";
import ProfileFields, { initProfile } from "./ProfileFields";
import VariantsEditor, { initVariants, serializeVariants } from "./VariantsEditor";

type ProductRef = { slug: string; name: string };

export default function ProductForm({
  mode,
  product,
  categories,
  others,
}: {
  mode: "create" | "edit";
  product?: Product & { active: boolean };
  categories: Category[];
  /** El resto de los productos, para elegir agregados. */
  others: ProductRef[];
}) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, mode, product?.slug ?? null), undefined);
  // Todo controlado: React vacía los campos no controlados después de una acción con error.
  const [d, setD] = useState({
    name: product?.name ?? "",
    slug: "",
    latin: product?.latin ?? "",
    category: product?.category ?? "",
    description: product?.description ?? "",
    care: product?.care ?? "",
    active: product?.active ?? true,
  });
  const text = (k: Exclude<keyof typeof d, "active">) => ({
    name: k,
    value: d[k],
    onChange: (e: { target: { value: string } }) => setD((x) => ({ ...x, [k]: e.target.value })),
  });
  const [variants, setVariants] = useState(() => initVariants(product?.options, product?.variants));
  const [profile, setProfile] = useState(() => initProfile(product?.profile));
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [addons, setAddons] = useState<string[]>((product?.addons ?? []).filter((s) => others.some((o) => o.slug === s)));
  const [uploadMsg, setUploadMsg] = useState("");
  const [uploading, setUploading] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const addonId = useId();
  const data = serializeVariants(variants);

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setUploadMsg("");
    const errors: string[] = [];
    for (const [i, file] of files.entries()) {
      setUploading(files.length > 1 ? `Subiendo ${i + 1} de ${files.length}…` : "Subiendo…");
      const res = await compressAndUpload(file);
      if (res.url) setImages((prev) => [...prev, res.url!]);
      else errors.push(files.length > 1 ? `${file.name}: ${res.error}` : (res.error ?? ""));
    }
    setUploading("");
    setUploadMsg(errors.join(" "));
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeImage = (src: string) => {
    setImages((im) => im.filter((x) => x !== src));
    setVariants((v) => ({ ...v, cells: Object.fromEntries(Object.entries(v.cells).map(([k, c]) => [k, c.image === src ? { ...c, image: "" } : c])) }));
  };

  const tops = categories.filter((c) => !c.parent);
  const imgBtn = "flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-forest transition hover:bg-paper disabled:opacity-40";

  return (
    <form action={action} className="max-w-3xl space-y-10">
      <input type="hidden" name="options" value={JSON.stringify(data.options)} />
      <input type="hidden" name="variants" value={JSON.stringify(data.variants)} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="profile" value={JSON.stringify(profile)} />
      <input type="hidden" name="addons" value={JSON.stringify(addons)} />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={label}>Nombre</span>
          <input {...text("name")} required className={field} placeholder="Ej: Monstera deliciosa" />
        </label>
        {mode === "create" && (
          <label className="block">
            <span className={label}>Dirección (opcional)</span>
            <input {...text("slug")} className={field} placeholder="se genera del nombre" />
          </label>
        )}
        <label className="block">
          <span className={label}>Nombre científico (opcional)</span>
          <input {...text("latin")} className={field} />
        </label>
        <label className="block">
          <span className={label}>Categoría</span>
          <select {...text("category")} required className={field}>
            <option value="" disabled>
              Elegí una categoría
            </option>
            {tops.flatMap((c) => [c, ...categories.filter((k) => k.parent === c.id)]).map((c) => (
              <option key={c.id} value={c.id}>
                {c.parent ? `— ${c.name}` : c.name}
                {c.visible === false ? " (oculta)" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>Descripción</span>
          <textarea {...text("description")} rows={4} className={`${field} py-3`} />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>Cuidados (opcional)</span>
          <textarea {...text("care")} rows={2} className={`${field} py-3`} />
        </label>
      </div>

      <ProfileFields value={profile} onChange={setProfile} />

      <fieldset>
        <legend className="font-display text-2xl text-forest">Variantes, precios y stock</legend>
        <p className="mb-5 mt-1 text-sm text-ink/75">
          Si el producto viene en varios tamaños o macetas, cargá esas opciones: se arma sola una fila por cada combinación.
        </p>
        <VariantsEditor state={variants} onChange={setVariants} images={images} />
      </fieldset>

      <fieldset>
        <legend className="font-display text-2xl text-forest">Fotos</legend>
        <p className="mt-1 text-sm text-ink/75">
          La primera es la principal. Podés subir fotos de cualquier tamaño, varias a la vez: se convierten solas a WebP liviano.
        </p>
        {images.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-3">
            {images.map((src, i) => (
              <li key={src} className="relative h-40 w-32 overflow-hidden rounded-2xl bg-sage-soft">
                {/* eslint-disable-next-line @next/next/no-img-element -- vista previa del panel */}
                <img src={src} alt={`Foto ${i + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute left-1.5 top-1.5 rounded-full bg-paper/90 px-2 py-0.5 text-xs text-forest">{i === 0 ? "Principal" : i + 1}</span>
                <div className="absolute inset-x-1 bottom-1 flex justify-between">
                  <button type="button" disabled={i === 0} onClick={() => setImages((im) => moveItem(im, i, -1))} aria-label={`Adelantar foto ${i + 1}`} className={imgBtn}>
                    <ArrowLeft size={15} aria-hidden />
                  </button>
                  <button type="button" onClick={() => removeImage(src)} aria-label={`Quitar foto ${i + 1}`} className={imgBtn}>
                    <Trash2 size={15} aria-hidden />
                  </button>
                  <button type="button" disabled={i === images.length - 1} onClick={() => setImages((im) => moveItem(im, i, 1))} aria-label={`Atrasar foto ${i + 1}`} className={imgBtn}>
                    <ArrowRight size={15} aria-hidden />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <label className="mt-4 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-forest px-6 text-sm text-forest transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest hover:bg-forest hover:text-paper">
          <Upload size={16} aria-hidden /> {uploading || "Subir fotos"}
          <input ref={fileRef} type="file" multiple accept="image/*" className="sr-only" disabled={!!uploading} onChange={(e) => upload([...(e.target.files ?? [])])} />
        </label>
        <p role="alert" className="mt-2 min-h-5 text-sm text-clay-ink">
          {uploadMsg}
        </p>
      </fieldset>

      <fieldset>
        <legend className="font-display text-2xl text-forest">Agregados</legend>
        <p className="mt-1 text-sm text-ink/75">Otros productos que se ofrecen para sumar en esta ficha, como una maceta o un sustrato.</p>
        {addons.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {addons.map((s) => {
              const name = others.find((o) => o.slug === s)?.name ?? s;
              return (
                <li key={s} className="flex items-center rounded-full border border-forest/20 pl-4 text-sm text-forest">
                  {name}
                  <button type="button" onClick={() => setAddons((a) => a.filter((x) => x !== s))} aria-label={`Quitar ${name}`} className="flex h-11 w-11 items-center justify-center rounded-full hover:text-clay-ink">
                    <X size={15} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 max-w-md">
          <label htmlFor={addonId} className="sr-only">
            Sumar un agregado
          </label>
          <select id={addonId} value="" onChange={(e) => e.target.value && setAddons((a) => [...a, e.target.value])} className={field}>
            <option value="">Elegí un producto…</option>
            {others
              .filter((o) => !addons.includes(o.slug))
              .map((o) => (
                <option key={o.slug} value={o.slug}>
                  {o.name}
                </option>
              ))}
          </select>
        </div>
      </fieldset>

      <label className="flex min-h-11 items-center gap-3 text-[15px] text-forest">
        <input type="checkbox" name="active" checked={d.active} onChange={(e) => setD((x) => ({ ...x, active: e.target.checked }))} className="h-5 w-5 accent-[#303e30]" />
        Visible en la tienda
      </label>

      <p role="alert" className="min-h-5 text-sm text-clay-ink">
        {state?.error}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending || !!uploading}
          className="flex min-h-12 items-center rounded-full bg-forest px-8 text-[15px] text-paper transition hover:bg-olive disabled:opacity-60"
        >
          {pending ? "Guardando…" : mode === "create" ? "Crear producto" : "Guardar cambios"}
        </button>
        <Link href="/admin/productos" className="flex min-h-12 items-center rounded-full px-6 text-sm text-forest transition hover:bg-forest/5">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
