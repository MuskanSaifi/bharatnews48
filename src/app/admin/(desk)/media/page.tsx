import { MediaLibrary } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { listMedia } from "@/server/queries";

export const metadata = { title: "Media" };

export default async function Page() {
  const access = await requireStaffPage(["media.view", "media.upload"]);
  if (access.forbidden) return <Forbidden />;
  const items = await listMedia();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">Media library</h1>
      <p className="text-sm text-muted">Images are stored as WebP, up to 5 MB. Video files are MP4 or WebM, up to 40 MB.</p>
      <MediaLibrary items={items} />
    </div>
  );
}
