import { SettingsForm } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { getSettings } from "@/server/queries";

export const metadata = { title: "Settings" };

export default async function Page() {
  const access = await requireStaffPage(["settings.view", "settings.edit"]);
  if (access.forbidden) return <Forbidden />;
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Website settings</h1>
      <SettingsForm settings={await getSettings()} />
    </div>
  );
}
