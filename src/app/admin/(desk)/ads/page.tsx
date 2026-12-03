import { AdManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listAds } from "@/server/queries";

export const metadata = { title: "Advertisements" };

export default async function Page() {
  const access = await requireStaffPage(["ads.view", "ads.edit"]);
  if (access.forbidden) return <Forbidden />;
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Advertisements</h1>
      <AdManager items={await listAds()} />
    </div>
  );
}
