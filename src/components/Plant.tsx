"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Side = "left" | "right" | "up";

/**
 * Planta decorativa del "escenario" de la home.
 *
 * - Parallax: `depth` > 0 la adelanta al scroll (primer plano), < 0 la retrasa (fondo).
 * - Entrada: con `enter` aparece desde ese borde cuando entra en pantalla.
 * - Clic/tap sobre la hoja (no sobre el área transparente): se corre hacia `exit` y vuelve sola.
 *   Es un chiche escondido: sin efecto de hover ni cambio de cursor.
 *
 * Nunca captura eventos por su caja: el hit-test se hace contra el canal alfa de la imagen,
 * así un link o botón que quede debajo de una zona transparente sigue funcionando.
 * Con `behind` la planta vive detrás del contenido: si en ese punto se ve texto, una foto
 * o un control, el clic es de ellos y no de la planta.
 */
export default function Plant({
  src,
  w,
  h,
  className = "",
  depth = 0,
  enter,
  exit = "left",
  sway = false,
  priority = false,
  sizes = "25vw",
  behind = false,
  imgClassName = "",
}: {
  src: string;
  w: number;
  h: number;
  /** Posición y tamaño (absolute ya viene puesto). */
  className?: string;
  depth?: number;
  enter?: Side;
  exit?: Side;
  sway?: boolean;
  priority?: boolean;
  sizes?: string;
  behind?: boolean;
  /** Retoques de la imagen en sí (p. ej. girarla) sin afectar la salida. */
  imgClassName?: string;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"hidden" | "in" | "away">(
    enter ? "hidden" : "in",
  );
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Parallax: desplazamiento relativo al scroll en el que la planta queda centrada.
  useEffect(() => {
    const el = outer.current;
    if (
      !el ||
      depth === 0 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let base = 0;
    let raf = 0;
    const measure = () => {
      const prev = el.style.transform;
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      base = r.top + scrollY + r.height / 2;
      el.style.transform = prev;
    };
    const apply = () => {
      raf = 0;
      // Lo que ya se ve al cargar arranca en su lugar; el resto queda en su lugar al pasar por el centro.
      const rest = base < innerHeight ? 0 : base - innerHeight / 2;
      el.style.transform = `translate3d(0, ${(-(scrollY - rest) * depth).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    apply();
    // Si la página cambia de alto (imágenes, fuentes), se vuelve a medir.
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, [depth]);

  // Entrada al aparecer en pantalla.
  useEffect(() => {
    if (!enter || !outer.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState((s) => (s === "hidden" ? "in" : s));
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(outer.current);
    return () => io.disconnect();
  }, [enter]);

  // Hit-test contra el alfa: clic para correrla.
  useEffect(() => {
    let alpha: Uint8ClampedArray | null = null;
    const AW = 96;
    let AH = 0;
    const probe = new window.Image();
    probe.onload = () => {
      AH = Math.max(
        1,
        Math.round((probe.naturalHeight / probe.naturalWidth) * AW),
      );
      const c = document.createElement("canvas");
      c.width = AW;
      c.height = AH;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(probe, 0, 0, AW, AH);
      alpha = ctx.getImageData(0, 0, AW, AH).data;
    };
    probe.src = src;

    const hit = (x: number, y: number) => {
      const el = img.current;
      if (!alpha || !el || stateRef.current !== "in") return false;
      const r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
      const px = Math.min(AW - 1, Math.floor(((x - r.left) / r.width) * AW));
      const py = Math.min(AH - 1, Math.floor(((y - r.top) / r.height) * AH));
      if (alpha[(py * AW + px) * 4 + 3] <= 70) return false;
      if (behind) {
        const top = document.elementFromPoint(x, y);
        if (
          top?.closest(
            "a, button, input, select, textarea, label, img, p, h1, h2, h3, li, figure",
          )
        )
          return false;
      }
      return true;
    };

    let timer: ReturnType<typeof setTimeout> | undefined;

    const onClick = (e: MouseEvent) => {
      if (!hit(e.clientX, e.clientY)) return;
      e.preventDefault();
      e.stopPropagation();
      setState("away");
      clearTimeout(timer);
      timer = setTimeout(() => setState("in"), 3800);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
    };
  }, [src, behind]);

  return (
    <div
      ref={outer}
      aria-hidden
      className={`pointer-events-none absolute will-change-transform ${className}`}
    >
      <div
        className="plant-motion"
        data-state={state}
        data-enter={enter}
        data-exit={exit}
      >
        <Image
          ref={img}
          src={src}
          alt=""
          width={w}
          height={h}
          priority={priority}
          sizes={sizes}
          draggable={false}
          className={`block h-auto w-full select-none ${sway ? "sway" : ""} ${imgClassName}`}
        />
      </div>
    </div>
  );
}
