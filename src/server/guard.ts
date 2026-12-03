import { auth } from "@/auth";
import { can, canAny, type Role } from "@/lib/permissions";
import { redirect } from "next/navigation";

export type SessionUser = { id: string; name?: string | null; email?: string | null; role: Role };

export async function sessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  };
}

export async function requirePermission(permission: string | string[]) {
  const user = await sessionUser();
  if (!user) return { ok: false as const, error: "You need to sign in.", status: 401 };
  const allowed = Array.isArray(permission) ? canAny(user.role, permission) : can(user.role, permission);
  if (!allowed) return { ok: false as const, error: "You do not have permission for this action.", status: 403 };
  return { ok: true as const, user };
}

export async function requireStaffPage(permission?: string | string[]) {
  const user = await sessionUser();
  if (!user || user.role === "user") redirect("/admin/login");
  if (!permission) return { user, forbidden: false as const };
  const allowed = Array.isArray(permission) ? canAny(user.role, permission) : can(user.role, permission);
  return { user, forbidden: !allowed as boolean };
}
