import { MessageList } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { one } from "@/lib/utils";
import { requireStaffPage } from "@/server/guard";
import { listMessages } from "@/server/queries";

export const metadata = { title: "Inbox" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const access = await requireStaffPage(["messages.view", "messages.edit"]);
  if (access.forbidden) return <Forbidden />;
  const status = one((await searchParams).status);
  const items = await listMessages(status);
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Inbox</h1>
      <div className="flex gap-3 text-sm">
        {["", "new", "read", "archived"].map((value) => (
          <a key={value || "all"} href={value ? `/admin/messages?status=${value}` : "/admin/messages"}>{value || "All"}</a>
        ))}
      </div>
      {items.length ? <MessageList items={items} /> : <p className="text-sm text-muted">No messages.</p>}
    </div>
  );
}
