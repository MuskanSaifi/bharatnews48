import Link from "next/link";
import { Forbidden } from "@/components/admin/shell";
import { cmsPath } from "@/lib/constants";
import { requireStaffPage } from "@/server/guard";
import { listPages } from "@/server/queries";

export const metadata = { title: "Pages" };

export default async function Page() {
  const access = await requireStaffPage(["pages.view", "pages.edit"]);
  if (access.forbidden) return <Forbidden />;
  const pages = await listPages();
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-4xl">Pages</h1>
        <Link href="/admin/pages/new" className="bg-signal px-3 py-2 text-sm text-white">New page</Link>
      </div>
      <ul className="divide-y border bg-white">
        {pages.map((page) => (
          <li key={page.id} className="flex items-center justify-between gap-3 p-3">
            <span>{page.title} <span className="text-muted">{cmsPath(page.slug)}</span></span>
            <Link href={`/admin/pages/${page.id}`} className="text-sm text-signal">Edit</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
