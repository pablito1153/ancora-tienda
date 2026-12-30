import { LOGO_H, LOGO_NAME, LOGO_NAME_H, LOGO_TAGLINE, LOGO_W } from "./logoPaths";

/**
 * Logotipo Ancora (trazos reales del logo de marca). Toma el color de `currentColor`;
 * la bajada "PLANTINES Y JARDINES" puede ir en otro color con `taglineClassName`.
 * Versiones a color para usar fuera de la web: /public/brand/ancora-logo.svg y ancora-isotipo.svg.
 */
export default function Logo({
  tagline = true,
  className = "",
  taglineClassName = "",
}: {
  tagline?: boolean;
  /** Definí el ancho acá (p. ej. `w-40`); el alto se ajusta solo. */
  className?: string;
  taglineClassName?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_W} ${tagline ? LOGO_H : LOGO_NAME_H}`}
      fillRule="evenodd"
      fill="currentColor"
      className={`block h-auto ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {LOGO_NAME.map((d, i) => (
        <path key={i} d={d} />
      ))}
      {tagline && <path d={LOGO_TAGLINE} className={taglineClassName} />}
    </svg>
  );
}
