import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { assertAdminPage } from "@/lib/auth/admin";
import { getHomeSectionsAdmin } from "@/lib/home/store";
import type { SectionState } from "@/lib/home/sections";
import SectionList from "./SectionList";

/** Una línea con lo que muestra hoy cada sección, para reconocerla sin abrirla. */
function summary(s: SectionState): string {
  switch (s.id) {
    case "hero":
      return `${s.data.titleLine1} ${s.data.titleLine2} · ${s.data.arches.map((a) => a.label).join(", ")}`;
    case "categorias":
      return s.data.title;
    case "favoritas":
      return `${s.data.title} · ${s.data.slugs.length} ${s.data.slugs.length === 1 ? "producto" : "productos"}`;
    case "vivero":
      return s.data.title.replaceAll("*", "");
    case "recomendador":
      return s.data.title.replaceAll("*", "");
    case "banner":
      return s.data.title;
  }
}

export default async function HomeAdmin() {
  await assertAdminPage();
  const sections = await getHomeSectionsAdmin();
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-light text-forest">Inicio</h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink/75">
            Las secciones de la página principal, en el orden en que se ven. Cambiá el orden con las flechas, ocultá las que no
            quieras mostrar y entrá a cada una para editar textos, fotos y productos.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex min-h-12 items-center gap-2 rounded-full border border-forest px-6 text-sm text-forest transition hover:bg-forest hover:text-paper"
        >
          Ver en la tienda <ExternalLink size={14} aria-hidden />
        </Link>
      </div>
      <SectionList items={sections.map((s) => ({ id: s.id, visible: s.visible, summary: summary(s) }))} />
    </div>
  );
}
