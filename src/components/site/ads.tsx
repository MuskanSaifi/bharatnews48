import { getActiveAd } from "@/server/queries";
import { AdLink } from "@/components/site/client";

export async function AdSlot({ placement }: { placement: string }) {
  const ad = await getActiveAd(placement);
  if (!ad) return null;
  return (
    <aside className="my-4" aria-label="Advertisement">
      <p className="mb-1 text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Advertisement</p>
      <AdLink id={ad.id} imageUrl={ad.imageUrl} alt={ad.alt || ad.name} href={ad.linkUrl} />
    </aside>
  );
}
