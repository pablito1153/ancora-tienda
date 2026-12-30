import { assertAdminPage } from "@/lib/auth/admin";
import { fetchSettings } from "@/lib/shop/store";
import SettingsForm from "./SettingsForm";

export default async function SettingsAdmin() {
  await assertAdminPage();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl font-light text-forest">Ajustes</h1>
      <p className="mt-2 max-w-xl text-[15px] text-ink/75">
        Datos del negocio y textos de la tienda. Los textos y fotos de la página principal se editan en Inicio.
      </p>
      <SettingsForm initial={await fetchSettings()} />
    </div>
  );
}
