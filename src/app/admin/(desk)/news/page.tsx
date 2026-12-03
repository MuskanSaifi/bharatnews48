import { NewsTable } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { can } from "@/lib/permissions";
import { clampPage, one } from "@/lib/utils";
import { requireStaffPage } from "@/server/guard";
import { adminArticles } from "@/server/queries";

export const metadata = { title: "News" };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; status?: string; trash?: string; sort?: string }> }) {
  const access = await requireStaffPage(["news.view", "news.view.own"]);
  if (access.forbidden) return <Forbidden />;
  const params = await searchParams;
  const sort = ["newest", "oldest", "updated", "published"].includes(one(params.sort)) ? one(params.sort) : "newest";
  const query = { q: one(params.q), status: one(params.status), page: clampPage(params.page), trash: params.trash === "1", sort };
  const data = await adminArticles({
    page: query.page,
    q: query.q,
    status: query.status,
    trash: params.trash === "1",
    sort,
    authorId: access.user.role === "reporter" ? access.user.id : undefined,
  });
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-4xl">{params.trash === "1" ? "Deleted stories" : "News"}</h1>
        <a className="text-sm text-signal" href={params.trash === "1" ? "/admin/news" : "/admin/news?trash=1"}>{params.trash === "1" ? "Back to the desk" : "Deleted stories"}</a>
      </div>
      <NewsTable data={data} canPublish={can(access.user.role, "news.publish")} canDelete={can(access.user.role, "news.delete")} canCreate={can(access.user.role, "news.create") || can(access.user.role, "news.edit")} query={query} />
    </div>
  );
}
