import { PageManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";

export const metadata = { title: "New page" };

export default async function Page() {
  const access = await requireStaffPage("pages.edit");
  if (access.forbidden) return <Forbidden />;
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">New page</h1>
      <PageManager />
    </div>
  );
}
