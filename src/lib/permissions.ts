export const ROLES = ["superadmin", "admin", "editor", "reporter", "seo", "ads", "user"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
  reporter: "Reporter",
  seo: "SEO Manager",
  ads: "Advertisement Manager",
  user: "Reader",
};

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  superadmin: ["*"],
  admin: [
    "dashboard.view",
    "news.*",
    "categories.*",
    "reporters.*",
    "users.*",
    "media.*",
    "breaking.*",
    "live.*",
    "podcast.*",
    "ads.*",
    "seo.*",
    "analytics.*",
    "pages.*",
    "settings.*",
    "comments.*",
    "homepage.*",
    "audit.view",
    "messages.*",
    "sample.delete",
  ],
  editor: [
    "dashboard.view",
    "news.view",
    "news.create",
    "news.edit",
    "news.review",
    "news.publish",
    "news.schedule",
    "news.delete",
    "media.*",
    "comments.moderate",
    "breaking.view",
    "breaking.edit",
    "podcast.view",
    "podcast.edit",
    "messages.view",
  ],
  reporter: [
    "dashboard.view",
    "news.view.own",
    "news.create",
    "news.edit.own",
    "news.submit",
    "news.delete.own",
    "media.view",
    "media.upload",
    "media.delete.own",
  ],
  seo: [
    "dashboard.view",
    "news.view",
    "news.seo",
    "seo.*",
    "pages.view",
    "pages.edit",
    "analytics.view",
    "media.view",
  ],
  ads: ["dashboard.view", "ads.*", "analytics.view", "media.view", "media.upload"],
  user: [],
};

export function can(role: Role | undefined, permission: string) {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role] || [];
  if (perms.includes("*") || perms.includes(permission)) return true;
  const resource = permission.split(".")[0];
  return perms.includes(`${resource}.*`);
}

export function canAny(role: Role | undefined, permissions: string[]) {
  return permissions.some((permission) => can(role, permission));
}

export function isStaff(role: Role | undefined) {
  return !!role && role !== "user";
}
