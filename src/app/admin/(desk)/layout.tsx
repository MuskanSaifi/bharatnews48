import type { Metadata } from "next";
import { Shell } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";

export const metadata: Metadata = {
  title: { default: "Newsroom", template: "%s | Newsroom" },
  robots: { index: false, follow: false },
};

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const access = await requireStaffPage();
  return <Shell user={access.user}>{children}</Shell>;
}
