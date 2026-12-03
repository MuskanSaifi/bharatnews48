import { redirect } from "next/navigation";
import { sessionUser } from "@/server/guard";
import { isStaff } from "@/lib/permissions";

export default async function Page() {
  const user = await sessionUser();
  if (!user) redirect("/login");
  redirect(isStaff(user.role) ? "/admin" : "/");
}
