import { UserManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listUsers } from "@/server/queries";

export const metadata = { title: "Users" };

export default async function Page() {
  const access = await requireStaffPage(["users.view", "users.edit"]);
  if (access.forbidden) return <Forbidden />;
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Users</h1>
      <UserManager users={await listUsers()} />
    </div>
  );
}
