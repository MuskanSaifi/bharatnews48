"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deletePodcastAction, savePodcastAction } from "@/server/actions";
import type { PodcastDTO } from "@/lib/types";

export function PodcastManager({ items }: { items: PodcastDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  async function onSubmit(formData: FormData) {
    const result = await savePodcastAction({
      title: formData.get("title"),
      description: formData.get("description"),
      youtubeUrl: formData.get("youtubeUrl"),
      published: formData.get("published") === "on",
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) router.refresh();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form action={onSubmit} className="grid h-fit gap-2 border border-line bg-white p-4">
        <h2 className="font-extrabold">New podcast</h2>
        <input name="title" required placeholder="Episode title" className="border px-3 py-2" />
        <textarea name="description" placeholder="Short description" className="border px-3 py-2" />
        <input name="youtubeUrl" required placeholder="https://www.youtube.com/watch?v=..." className="border px-3 py-2" />
        <label className="text-sm"><input name="published" type="checkbox" defaultChecked /> Show on the website</label>
        <button className="w-fit bg-signal px-3 py-2 font-semibold text-white">Save podcast</button>
        {note ? <p className="text-sm">{note}</p> : null}
      </form>
      <ul className="grid gap-2">
        {items.length ? items.map((item) => (
          <li key={item.id} className="border border-[#eee] bg-white p-3">
            <p className="font-bold">{item.title}</p>
            <p className="mt-1 break-all text-xs text-muted">{item.youtubeUrl}</p>
            <p className="mt-1 text-xs">{item.published ? "On the site" : "Hidden"}</p>
            <button type="button" className="mt-2 text-sm font-semibold text-signal" onClick={async () => { const result = await deletePodcastAction(item.id); setNote(result.ok ? result.message || "Removed" : result.error); if (result.ok) router.refresh(); }}>Remove</button>
          </li>
        )) : <li className="border border-dashed border-line bg-white p-4 text-sm text-muted">No podcast yet. Paste a YouTube link on the left.</li>}
      </ul>
    </div>
  );
}
