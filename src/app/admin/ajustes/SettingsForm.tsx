"use client";

import { useActionState, useState } from "react";
import { SETTING_GROUPS, type Settings } from "@/lib/shop/settings";
import { TextField } from "../inicio/forms/ui";
import SaveBar from "../SaveBar";
import { saveSettings } from "./actions";

export default function SettingsForm({ initial }: { initial: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  const [d, setD] = useState(initial);
  return (
    <form action={action} className="mt-10 space-y-12">
      <input type="hidden" name="data" value={JSON.stringify(d)} />
      {SETTING_GROUPS.map((g) => (
        <fieldset key={g.title}>
          <legend className="mb-5 font-display text-3xl text-forest">{g.title}</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.key} className={f.multiline ? "sm:col-span-2" : ""}>
                <TextField label={f.label} value={d[f.key]} onChange={(v) => setD((x) => ({ ...x, [f.key]: v }))} max={f.max} multiline={f.multiline} help={f.help} />
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <SaveBar state={state} pending={pending} />
    </form>
  );
}
