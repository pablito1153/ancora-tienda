/**
 * Recomendador «Encontrá tu planta»: el perfil que se carga en el panel, las preguntas al cliente
 * y las reglas que los cruzan. Archivo puro para que `node --test` lo corra sin configuración.
 */
type Option<T extends string> = { id: T; label: string; hint?: string };

export type Place = "interior" | "exterior";
export type Light = "poca" | "media" | "mucha" | "pleno";
export type Water = "poco" | "moderado" | "frecuente";
export type Size = "mesa" | "piso" | "colgante";

export type PlantProfile = {
  place: Place | "ambos";
  /** Todas las que tolera. */
  light: Light[];
  water: Water;
  size: Size[];
  /** Si es segura para perros y gatos; "" = no se sabe (no se recomienda a quien tiene). */
  pets: "si" | "no" | "";
};

// ─── Opciones del panel ───
export const PROFILE_PLACES: Option<PlantProfile["place"]>[] = [
  { id: "interior", label: "Interior" },
  { id: "exterior", label: "Exterior" },
  { id: "ambos", label: "Los dos" },
];
/** De menos a más: el orden se usa para medir qué tan lejos está una opción de otra. */
export const LIGHTS: Option<Light>[] = [
  { id: "poca", label: "Poca luz", hint: "Pasillo, baño o lejos de la ventana" },
  { id: "media", label: "Luz media", hint: "Se ve bien de día, a unos metros de la ventana" },
  { id: "mucha", label: "Mucha luz, sin sol directo", hint: "Al lado de una ventana luminosa o bajo una galería" },
  { id: "pleno", label: "Sol directo", hint: "Le da el sol varias horas por día" },
];
export const WATERS: Option<Water>[] = [
  { id: "poco", label: "Poco", hint: "Cada 15 días o más" },
  { id: "moderado", label: "Moderado", hint: "Más o menos una vez por semana" },
  { id: "frecuente", label: "Frecuente", hint: "Varias veces por semana" },
];
export const SIZES: Option<Size>[] = [
  { id: "mesa", label: "Mesa o repisa" },
  { id: "piso", label: "Piso" },
  { id: "colgante", label: "Colgante" },
];
export const PETS: Option<PlantProfile["pets"]>[] = [
  { id: "si", label: "Apta" },
  { id: "no", label: "Tóxica" },
  { id: "", label: "No sé" },
];

const has = <T extends string>(options: Option<T>[], x: unknown): x is T => options.some((o) => o.id === x);
const pick = <T extends string>(options: Option<T>[], x: unknown): T[] =>
  Array.isArray(x) ? options.filter((o) => x.includes(o.id)).map((o) => o.id) : [];

/** Lee el perfil guardado; null si está vacío o incompleto (el producto no se recomienda). */
export function parseProfile(raw: unknown): PlantProfile | null {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const light = pick(LIGHTS, r.light);
  const size = pick(SIZES, r.size);
  if (!has(PROFILE_PLACES, r.place) || !has(WATERS, r.water) || !light.length || !size.length) return null;
  return { place: r.place, light, water: r.water, size, pets: has(PETS, r.pets) ? r.pets : "" };
}

/** Al guardar en el panel: o está vacío, o están los cuatro datos obligatorios. */
export function profileError(raw: unknown): string | null {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const empty = !r.place && !r.water && !pick(LIGHTS, r.light).length && !pick(SIZES, r.size).length && !r.pets;
  return empty || parseProfile(raw) ? null : "En «Ambiente ideal» completá lugar, luz, riego y tamaño, o dejá todo vacío.";
}

// ─── Preguntas al cliente ───
export type Answers = { lugar: Place; luz: Light; riego: Water; mascotas: "si" | "no"; tamano: Size | "cualquiera" };
export type QuestionId = keyof Answers;

/** Los ids son también los parámetros de la URL, en este orden. */
export const QUESTIONS: { id: QuestionId; title: string; options: (Option<string> & { short: string })[] }[] = [
  {
    id: "lugar",
    title: "¿Dónde la vas a poner?",
    options: [
      { id: "interior", label: "Adentro de casa", hint: "Living, dormitorio, oficina", short: "interior" },
      { id: "exterior", label: "Afuera", hint: "Balcón, patio o jardín", short: "exterior" },
    ],
  },
  {
    id: "luz",
    title: "¿Cuánta luz tiene ese lugar?",
    options: LIGHTS.map((l) => ({ ...l, short: l.label.toLowerCase() })),
  },
  {
    id: "riego",
    title: "¿Cada cuánto la regarías?",
    options: [
      { id: "poco", label: "Me olvido seguido", hint: "Cada 15 días, con suerte", short: "poco riego" },
      { id: "moderado", label: "Una vez por semana", hint: "Lo tengo en la rutina", short: "riego semanal" },
      { id: "frecuente", label: "Varias veces por semana", hint: "Me gusta estar encima", short: "riego frecuente" },
    ],
  },
  {
    id: "mascotas",
    title: "¿Hay perros o gatos cerca?",
    options: [
      { id: "si", label: "Sí", hint: "Solo te mostramos las aptas para mascotas", short: "con mascotas" },
      { id: "no", label: "No", short: "sin mascotas" },
    ],
  },
  {
    id: "tamano",
    title: "¿Qué tamaño buscás?",
    options: [
      { id: "mesa", label: "Para una mesa o repisa", short: "para mesa o repisa" },
      { id: "piso", label: "Grande, para el piso", short: "para el piso" },
      { id: "colgante", label: "Colgante", short: "colgante" },
      { id: "cualquiera", label: "Me da igual", short: "cualquier tamaño" },
    ],
  },
];

/** Las respuestas válidas, en orden y sin huecos: lo que sigue a una pregunta sin responder se descarta. */
export function readAnswers(get: (id: QuestionId) => string | null): Partial<Answers> {
  const out: Record<string, string> = {};
  for (const q of QUESTIONS) {
    const value = get(q.id);
    if (!q.options.some((o) => o.id === value)) break;
    out[q.id] = value!;
  }
  return out as Partial<Answers>;
}

export const isComplete = (a: Partial<Answers>): a is Answers => QUESTIONS.every((q) => a[q.id]);

/** «interior, poca luz, poco riego…», para el mensaje de WhatsApp. */
export const describeAnswers = (a: Partial<Answers>) =>
  QUESTIONS.flatMap((q) => q.options.find((o) => o.id === a[q.id])?.short ?? []).join(", ");

// ─── Reglas ───
export type Match = { fits: boolean; score: number; reasons: string[]; cautions: string[] };

const LIGHT_REASON: Record<Light, string> = {
  poca: "Tolera poca luz",
  media: "Va bien con luz media",
  mucha: "Le gusta la luz sin sol directo",
  pleno: "Aguanta el sol directo",
};
const WATER_REASON: Record<Water, string> = {
  poco: "Se riega poco",
  moderado: "Pide un riego por semana, más o menos",
  frecuente: "Le gusta el riego frecuente",
};
const SIZE_REASON: Record<Size, string> = {
  mesa: "Queda bien en una mesa o repisa",
  piso: "Va en el piso y ocupa lugar",
  colgante: "Se luce colgada",
};
const rank = <T extends string>(options: Option<T>[], id: T) => options.findIndex((o) => o.id === id);

/** null = no se recomienda: no va en ese lugar, no es segura para sus mascotas, o la luz o el riego están muy lejos. */
export function matchPlant(p: PlantProfile, a: Answers): Match | null {
  if (p.place !== "ambos" && p.place !== a.lugar) return null;
  if (a.mascotas === "si" && p.pets !== "si") return null;

  const reasons: string[] = [];
  const cautions: string[] = [];
  let score = 0;
  let fits = true;

  // > 0: la planta quiere más luz de la que hay.
  const lightGap = p.light
    .map((l) => rank(LIGHTS, l) - rank(LIGHTS, a.luz))
    .reduce((best, g) => (Math.abs(g) < Math.abs(best) ? g : best));
  if (Math.abs(lightGap) > 1) return null;
  if (lightGap === 0) reasons.push(LIGHT_REASON[a.luz]);
  else {
    fits = false;
    score += 3;
    cautions.push(lightGap > 0 ? "Le vendría mejor un poco más de luz" : a.luz === "pleno" ? "Hay que cuidarla del sol directo" : "Prefiere un poco menos de luz");
  }

  // > 0: la planta pide más riego del que le van a dar.
  const waterGap = rank(WATERS, p.water) - rank(WATERS, a.riego);
  if (waterGap > 1) return null;
  if (waterGap === 1) {
    fits = false;
    score += 3;
    cautions.push("Necesita que la riegues un poco más seguido");
  } else {
    reasons.push(WATER_REASON[p.water]);
    score += -waterGap;
    if (waterGap < 0) cautions.push("Ojo con regarla de más");
  }

  if (a.mascotas === "si") reasons.push("Apta para perros y gatos");

  if (a.tamano !== "cualquiera") {
    if (p.size.includes(a.tamano)) reasons.push(SIZE_REASON[a.tamano]);
    else {
      fits = false;
      score += 2;
      cautions.push("No es el tamaño que buscabas");
    }
  }
  return { fits, score, reasons, cautions };
}

export const MAX_RESULTS = 4;

/** Las que encajan primero; si no llegan a cuatro, se completa con las más cercanas. */
export function recommend<T extends { profile?: PlantProfile | null }>(plants: T[], a: Answers): { plant: T; match: Match }[] {
  return plants
    .flatMap((plant) => {
      const match = plant.profile ? matchPlant(plant.profile, a) : null;
      return match ? [{ plant, match }] : [];
    })
    .sort((x, y) => Number(y.match.fits) - Number(x.match.fits) || x.match.score - y.match.score)
    .slice(0, MAX_RESULTS);
}
