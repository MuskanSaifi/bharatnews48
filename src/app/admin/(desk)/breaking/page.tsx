import { BreakingManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listBreaking } from "@/server/queries";

export const metadata = { title: "Breaking news" };

export default async function Page() {
  const access = await requireStaffPage(["breaking.view", "breaking.edit"]);
  if (access.forbidden) return <Forbidden />;
  const items = await listBreaking();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Breaking ticker</h1>
      <p className="text-sm text-muted">Items appear while they are active and inside their start and end time. Leave the times empty to keep an item on.</p>
      <BreakingManager items={items} />
    </div>
  );
}
