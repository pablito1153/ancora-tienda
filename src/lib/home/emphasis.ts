/** Un tramo de texto; `em` = va en itálica. */
export type Segment = { text: string; em: boolean };

/**
 * Convierte "Un lugar *echan raíces*." en tramos normales e itálicos. Solo cuenta un par
 * `*palabra*` pegado al texto (sin espacio después del primer asterisco ni antes del segundo),
 * así que un asterisco suelto como en "2 * 3" se muestra tal cual.
 */
export function splitEmphasis(s: string): Segment[] {
  const out: Segment[] = [];
  const re = /\*(\S(?:[^*]*\S)?)\*/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), em: false });
    out.push({ text: m[1], em: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), em: false });
  return out;
}
