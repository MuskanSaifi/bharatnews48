import { HomepageManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { getSettings } from "@/server/queries";

export const metadata = { title: "Homepage" };

export default async function Page() {
  const access = await requireStaffPage(["homepage.view", "homepage.edit"]);
  if (access.forbidden) return <Forbidden />;
  const settings = await getSettings();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Homepage</h1>
      <p className="max-w-2xl text-sm text-muted">Kaun sa block site par dikhe, yahan se on ya off karo. Khabar kaun si aayegi, woh story ke featured, trending aur category flags se aati hai.</p>
      <HomepageManager sections={settings.homepageSections} />
    </div>
  );
}
