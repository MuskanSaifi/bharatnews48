import { PodcastManager } from "@/components/admin/podcast-manager";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listPodcasts } from "@/server/queries";

export const metadata = { title: "Podcast" };

export default async function Page() {
  const access = await requireStaffPage(["podcast.view", "podcast.edit"]);
  if (access.forbidden) return <Forbidden />;
  const items = await listPodcasts(false);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-serif text-4xl">Podcast</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">YouTube podcast yahan paste karo. Live TV sirf live stream ke liye hai. Save ke baad video website ke Podcast page par chalegi.</p>
      </div>
      <PodcastManager items={items} />
    </div>
  );
}
