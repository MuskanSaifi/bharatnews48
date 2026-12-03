import { LiveManager } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listLive } from "@/server/queries";

export const metadata = { title: "Live TV" };

export default async function Page() {
  const access = await requireStaffPage(["live.view", "live.edit"]);
  if (access.forbidden) return <Forbidden />;
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Live TV</h1>
      <p className="text-sm text-muted">Use a YouTube live or video URL you are allowed to embed, or a direct MP4 or HLS address. Only one stream is shown on the site.</p>
      <LiveManager items={await listLive()} />
    </div>
  );
}
