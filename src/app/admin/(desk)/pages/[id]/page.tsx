import { notFound } from "next/navigation";
import { PageManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { adminPage } from "@/server/queries";

export const metadata = { title: "Edit page" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const access = await requireStaffPage("pages.edit");
  if (access.forbidden) return <Forbidden />;
  const page = await adminPage((await params).id);
  if (!page) notFound();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">{page.title}</h1>
      <PageManager page={page} />
    </div>
  );
}
