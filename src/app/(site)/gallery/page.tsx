import { galleryImages, getLang } from "@/server/queries";
import { clampPage } from "@/lib/utils";
import { t } from "@/lib/i18n";
import Link from "next/link";

export const metadata = { title: "Photo Gallery", description: "Photographs from Bharat News 48 stories.", alternates: { canonical: "/gallery" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [lang, photos] = await Promise.all([getLang(), galleryImages(clampPage((await searchParams).page))]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-serif text-5xl">{t(lang, "gallery")}</h1>
      {photos.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {photos.map((photo) => (
            <Link key={`${photo.href}-${photo.url}`} href={photo.href} className="block aspect-[4/3] overflow-hidden bg-[#ebe4da]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.alt} className="h-full w-full object-cover" />
            </Link>
          ))}
        </div>
      ) : <p className="mt-6 text-muted">{t(lang, "noPhotos")}</p>}
    </div>
  );
}
