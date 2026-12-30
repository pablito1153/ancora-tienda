"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowLeft, Check, Info, MessageCircle } from "lucide-react";
import { QUESTIONS, describeAnswers, isComplete, readAnswers, recommend, type Answers, type Match } from "@/lib/plants/finder";
import { isAvailable } from "@/lib/shop/variants";
import { isWhatsAppConfigured, whatsappUrl } from "@/lib/whatsapp";
import type { Product } from "@/data/products";
import { useCatalog } from "./CatalogContext";
import ProductCard from "./ProductCard";
import { useShop } from "./ShopContext";

const PATH = "/encontra-tu-planta";
const urlFor = (a: Partial<Answers>) => {
  const q = new URLSearchParams(a as Record<string, string>).toString();
  return q ? `${PATH}?${q}` : PATH;
};

/**
 * Las respuestas viven en la URL: el botón «atrás» del navegador vuelve una pregunta, y al
 * volver de una ficha los resultados siguen ahí.
 */
export default function PlantFinder() {
  const params = useSearchParams();
  const answers = readAnswers((id) => params.get(id));
  const step = QUESTIONS.findIndex((q) => !answers[q.id]);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);

  // Al cambiar de pregunta, el foco pasa al título nuevo (el botón tocado ya no existe).
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  const go = (a: Partial<Answers>) => window.history.pushState(null, "", urlFor(a));
  /** Deja las respuestas anteriores a la pregunta `i`. */
  const until = (i: number) => Object.fromEntries(QUESTIONS.slice(0, i).map((q) => [q.id, answers[q.id]])) as Partial<Answers>;

  if (isComplete(answers)) {
    return <Results answers={answers} headingRef={heading} onBack={() => go(until(QUESTIONS.length - 1))} onReset={() => go({})} />;
  }

  const q = QUESTIONS[step];
  return (
    <section className="mx-auto flex min-h-[70vh] scroll-mt-16 sm:scroll-mt-20 max-w-3xl flex-col px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
      <div className="flex min-h-11 items-center justify-between gap-4 text-sm text-ink/75">
        <p>
          Pregunta {step + 1} de {QUESTIONS.length}
        </p>
        {step > 0 && (
          <button type="button" onClick={() => go(until(step - 1))} className="flex min-h-11 items-center gap-2 transition hover:text-forest">
            <ArrowLeft size={15} aria-hidden /> Volver
          </button>
        )}
      </div>
      <div className="mt-2 h-px bg-forest/15" aria-hidden>
        <div className="h-px bg-forest transition-[width] duration-500" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
      </div>
      <div key={q.id} className="rise">
        <h1 ref={heading} tabIndex={-1} className="mt-10 text-balance font-display text-[2.6rem] font-light leading-[1.02] text-forest outline-none sm:text-6xl">
          {q.title}
        </h1>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {q.options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => go({ ...answers, [q.id]: o.id })}
              className="flex min-h-[4.5rem] flex-col justify-center rounded-ctl border border-forest/20 bg-card px-5 py-4 text-left transition hover:border-forest hover:bg-sage-soft/60 active:scale-[0.99]"
            >
              <span className="text-base text-forest">{o.label}</span>
              {o.hint && <span className="mt-0.5 text-[13px] text-ink/75">{o.hint}</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Results({
  answers,
  headingRef,
  onBack,
  onReset,
}: {
  answers: Answers;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  onReset: () => void;
}) {
  const { products } = useCatalog();
  const { settings } = useShop();
  const results = recommend(products.filter((p) => p.variants.some(isAvailable)), answers);
  const fits = results.filter((r) => r.match.fits);
  const described = describeAnswers(answers);
  const waHref = isWhatsAppConfigured(settings.whatsapp)
    ? whatsappUrl(settings.whatsapp, `¡Hola Ancora! Busco una planta para este lugar: ${described}. ¿Cuál me recomiendan?`)
    : null;

  const [title, text] = fits.length
    ? [
        fits.length === 1 ? "Esta va con tu lugar" : "Estas van con tu lugar",
        fits.length < results.length ? "Al final sumamos otras que se acercan: fijate qué cuidado extra pide cada una." : "",
      ]
    : results.length
      ? ["Ninguna encaja del todo", "Estas son las que más se acercan. Fijate qué cuidado extra pide cada una."]
      : [
          "No tenemos una para recomendarte",
          answers.mascotas === "si"
            ? "Solo mostramos plantas que sabemos que son seguras para perros y gatos, y hoy no hay ninguna que vaya con ese lugar."
            : "Hoy no hay ninguna en la tienda que vaya con ese lugar.",
        ];

  return (
    <section className="mx-auto max-w-7xl scroll-mt-16 px-5 pb-20 sm:scroll-mt-20 pt-10 sm:px-8 sm:pt-16">
      <h1 ref={headingRef} tabIndex={-1} className="rise text-balance font-display text-[2.6rem] font-light leading-[1.02] text-forest outline-none sm:text-6xl">
        {title}
      </h1>
      {text && <p className="rise d1 mt-4 max-w-[60ch] text-[15px] leading-relaxed text-ink/80">{text}</p>}
      <p className="rise d1 mt-4 text-sm text-ink/75">Buscaste: {described}.</p>
      <div className="mt-2 flex flex-wrap gap-x-6 text-sm text-forest">
        <button type="button" onClick={onBack} className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline">
          <ArrowLeft size={15} aria-hidden /> Volver
        </button>
        <button type="button" onClick={onReset} className="min-h-11 underline underline-offset-4">
          Empezar de nuevo
        </button>
      </div>

      {results.length > 0 && <Grid items={results} />}

      <div className="mt-14 flex flex-col items-start gap-5 rounded-frame bg-cream p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="max-w-[48ch] text-[15px] leading-relaxed text-ink/80">
          {results.length ? "¿Seguís con dudas? Escribinos y te ayudamos a elegir." : "Escribinos y vemos qué podemos conseguirte."}
        </p>
        <div className="flex flex-wrap gap-3">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2 rounded-ctl bg-forest px-6 text-sm text-paper transition hover:bg-olive"
            >
              <MessageCircle size={17} strokeWidth={1.6} aria-hidden /> Consultar por WhatsApp
            </a>
          )}
          <Link href="/tienda" className="flex min-h-12 items-center rounded-ctl border border-forest/25 px-6 text-sm text-forest transition hover:border-forest">
            Ver toda la tienda
          </Link>
        </div>
      </div>
    </section>
  );
}

function Grid({ items }: { items: { plant: Product; match: Match }[] }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {items.map(({ plant, match }, i) => (
        <li key={plant.slug} className="rise" style={{ animationDelay: `${i * 60}ms` }}>
          <ProductCard product={plant} priority={i < 2} showCategory={false} fullHeight={false} />
          <ul className="mt-4 space-y-1.5 text-[13px] leading-snug sm:px-1">
            {match.reasons.map((r) => (
              <li key={r} className="flex gap-2 text-forest">
                <Check size={15} strokeWidth={1.8} aria-hidden className="mt-px shrink-0" /> {r}
              </li>
            ))}
            {match.cautions.map((c) => (
              <li key={c} className="flex gap-2 text-clay-ink">
                <Info size={15} strokeWidth={1.8} aria-hidden className="mt-px shrink-0" /> {c}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
