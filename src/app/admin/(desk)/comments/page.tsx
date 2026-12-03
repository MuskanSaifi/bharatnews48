import { CommentModeration } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { one } from "@/lib/utils";
import { requireStaffPage } from "@/server/guard";
import { listComments } from "@/server/queries";

export const metadata = { title: "Comments" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const access = await requireStaffPage("comments.moderate");
  if (access.forbidden) return <Forbidden />;
  const status = one((await searchParams).status);
  const items = await listComments(status);
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Comments</h1>
      <div className="flex gap-3 text-sm">
        {["", "pending", "approved", "rejected", "spam"].map((value) => (
          <a key={value || "all"} href={value ? `/admin/comments?status=${value}` : "/admin/comments"} className={status === value ? "font-semibold text-signal" : ""}>{value || "All"}</a>
        ))}
      </div>
      <CommentModeration items={items} />
    </div>
  );
}
