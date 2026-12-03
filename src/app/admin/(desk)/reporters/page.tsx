import { UserManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listUsers } from "@/server/queries";

export const metadata = { title: "Reporters" };

export default async function Page() {
  const access = await requireStaffPage(["reporters.view", "reporters.edit", "users.view"]);
  if (access.forbidden) return <Forbidden />;
  const users = await listUsers("reporter");
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Reporters</h1>
      <p className="text-sm text-muted">Reporters can file drafts and submit them. They cannot publish or open super admin tools.</p>
      <UserManager users={users} fixedRole="reporter" />
    </div>
  );
}
