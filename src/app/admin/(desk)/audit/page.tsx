import { Forbidden } from "@/components/admin/shell";
import { formatDate } from "@/lib/utils";
import { requireStaffPage } from "@/server/guard";
import { listAudit } from "@/server/queries";
import { clampPage } from "@/lib/utils";

export const metadata = { title: "Audit log" };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const access = await requireStaffPage("audit.view");
  if (access.forbidden) return <Forbidden />;
  const page = clampPage((await searchParams).page);
  const data = await listAudit(page);
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Audit log</h1>
      <div className="overflow-x-auto border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper"><tr><th className="p-2">When</th><th className="p-2">Who</th><th className="p-2">Action</th><th className="p-2">Record</th></tr></thead>
          <tbody>
            {data.items.map((row) => (
              <tr key={row.id} className="border-t"><td className="p-2">{formatDate(row.createdAt, "en")}</td><td className="p-2">{row.actor}</td><td className="p-2">{row.action}</td><td className="p-2">{row.entity} {row.entityId}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-3 text-sm">
        {page > 1 ? <a href={`/admin/audit?page=${page - 1}`}>Previous</a> : null}
        {page < data.pages ? <a href={`/admin/audit?page=${page + 1}`}>Next</a> : null}
      </div>
    </div>
  );
}
