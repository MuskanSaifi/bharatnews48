import Link from "next/link";
import { UserManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { STATUS_LABELS } from "@/lib/constants";
import { can } from "@/lib/permissions";
import { requireStaffPage } from "@/server/guard";
import { adminArticles, listUsers } from "@/server/queries";

export const metadata = { title: "Editors" };

export default async function Page() {
  const access = await requireStaffPage(["news.review", "users.view"]);
  if (access.forbidden) return <Forbidden />;
  const queue = await adminArticles({ status: "pending_review" });
  const editors = can(access.user.role, "users.view") ? await listUsers("editor") : [];
  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-4xl">Editors</h1>
      <section>
        <h2 className="font-serif text-2xl">Review queue</h2>
        <ul className="mt-3 divide-y border border-line bg-white">
          {queue.items.length ? queue.items.map((article) => (
            <li key={article.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div>
                <Link href={`/admin/news/${article.id}`} className="font-semibold">{article.headline}</Link>
                <p className="text-xs text-muted">{article.authorName} · {STATUS_LABELS[article.status]}</p>
              </div>
              <Link href={`/admin/preview/${article.id}`} target="_blank" rel="noopener noreferrer" className="text-sm text-signal">Preview</Link>
            </li>
          )) : <li className="p-3 text-sm text-muted">Nothing is waiting for review.</li>}
        </ul>
      </section>
      {can(access.user.role, "users.edit") ? (
        <section>
          <h2 className="mb-3 font-serif text-2xl">Editor accounts</h2>
          <UserManager users={editors} fixedRole="editor" />
        </section>
      ) : null}
    </div>
  );
}
