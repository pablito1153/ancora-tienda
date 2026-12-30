"use client";

import { LIGHTS, PETS, PROFILE_PLACES, SIZES, WATERS, type PlantProfile } from "@/lib/plants/finder";
import { labelCls } from "../inicio/forms/ui";

/** Igual que PlantProfile, pero con lugar y riego sin elegir mientras se completa. */
export type ProfileDraft = Omit<PlantProfile, "place" | "water"> & { place: PlantProfile["place"] | ""; water: PlantProfile["water"] | "" };

const EMPTY: ProfileDraft = { place: "", light: [], water: "", size: [], pets: "" };
export const initProfile = (p?: PlantProfile | null): ProfileDraft => p ?? EMPTY;

export default function ProfileFields({ value: v, onChange }: { value: ProfileDraft; onChange: (v: ProfileDraft) => void }) {
  const set = (patch: Partial<ProfileDraft>) => onChange({ ...v, ...patch });
  const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const started = !!v.place || !!v.water || v.light.length > 0 || v.size.length > 0 || !!v.pets;

  return (
    <fieldset>
      <legend className="font-display text-2xl text-forest">Ambiente ideal</legend>
      <p className="mt-1 text-sm text-ink/75">
        Con esto la página «Encontrá tu planta» sabe a quién recomendársela. Si no es una planta, dejalo vacío.
      </p>
      <div className="mt-5 space-y-6">
        <Chips label="Lugar" options={PROFILE_PLACES} selected={[v.place]} onPick={(place) => set({ place })} />
        <Chips label="Luz (todas las que tolera)" multiple options={LIGHTS} selected={v.light} onPick={(id) => set({ light: toggle(v.light, id) })} />
        <Chips label="Riego" options={WATERS} selected={[v.water]} onPick={(water) => set({ water })} />
        <Chips label="Tamaño (uno o más)" multiple options={SIZES} selected={v.size} onPick={(id) => set({ size: toggle(v.size, id) })} />
        <Chips
          label="Perros y gatos"
          options={PETS}
          selected={[v.pets]}
          onPick={(pets) => set({ pets })}
          help="Con «No sé», no se le recomienda a quien tiene mascotas."
        />
      </div>
      {started && (
        <button type="button" onClick={() => onChange(EMPTY)} className="mt-3 min-h-11 text-sm text-forest underline underline-offset-4">
          Vaciar y no recomendarla
        </button>
      )}
    </fieldset>
  );
}

function Chips<T extends string>({
  label,
  options,
  selected,
  onPick,
  multiple = false,
  help,
}: {
  label: string;
  options: { id: T; label: string; hint?: string }[];
  selected: (T | "")[];
  onPick: (id: T) => void;
  multiple?: boolean;
  help?: string;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className={labelCls}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = selected.includes(o.id);
          return (
            <label
              key={o.id}
              className={`flex min-h-11 cursor-pointer flex-col justify-center rounded-2xl border px-4 py-2 transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest ${
                on ? "border-forest bg-forest text-paper" : "border-forest/20 text-forest hover:border-forest/50"
              }`}
            >
              <input type={multiple ? "checkbox" : "radio"} checked={on} onChange={() => onPick(o.id)} className="sr-only" />
              <span className="text-sm">{o.label}</span>
              {o.hint && <span className={`text-xs ${on ? "text-paper/75" : "text-ink/70"}`}>{o.hint}</span>}
            </label>
          );
        })}
      </div>
      {help && <p className="mt-1.5 text-xs text-ink/75">{help}</p>}
    </div>
  );
}
