"use client";

import { useEffect, useRef, useState } from "react";

const BLOCKS = ["H1", "H2", "H3", "H4", "H5", "H6", "P"] as const;

export function RichEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!ref.current || ready.current) return;
    ref.current.innerHTML = value || "";
    ready.current = true;
  }, [value]);
  const sync = () => onChange(ref.current?.innerHTML || "");
  const run = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    sync();
  };
  function insertHtml(html: string) {
    ref.current?.focus();
    document.execCommand("insertHTML", false, html);
    sync();
  }
  async function addImage(file: File) {
    setNote("Uploading image…");
    const body = new FormData();
    body.set("file", file);
    body.set("folder", "content");
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = await response.json();
    if (!response.ok) {
      setNote(data.error || "Upload failed");
      return;
    }
    const alt = window.prompt("Image description", file.name.replace(/\.[^.]+$/, "")) || "";
    insertHtml(`<figure><img src="${data.url}" alt="${alt.replace(/"/g, "")}" /><figcaption>${alt.replace(/[<>]/g, "")}</figcaption></figure>`);
    setNote("Image added to the story.");
  }
  function addVideo() {
    const href = window.prompt("YouTube or MP4 URL");
    if (!href) return;
    const id = href.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/)?.[1];
    if (id) insertHtml(`<p><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></p>`);
    else if (/\.(mp4|webm)(\?|$)/i.test(href) || href.startsWith("/uploads/")) insertHtml(`<p><video controls src="${href.replace(/"/g, "")}"></video></p>`);
    else setNote("Use a YouTube link or an MP4 address.");
  }
  return (
    <div className="border border-line bg-white">
      <div className="flex flex-wrap gap-1 border-b border-line p-2">
        <select className="border px-2 py-1 text-xs" defaultValue="" onChange={(event) => { const block = event.target.value; if (block) run("formatBlock", `<${block.toLowerCase()}>`); event.target.value = ""; }}>
          <option value="">Heading</option>
          {BLOCKS.map((block) => <option key={block} value={block}>{block === "P" ? "Paragraph" : block}</option>)}
        </select>
        <button type="button" className="border px-2 py-1 text-xs font-bold" onClick={() => run("bold")}>B</button>
        <button type="button" className="border px-2 py-1 text-xs italic" onClick={() => run("italic")}>I</button>
        <button type="button" className="border px-2 py-1 text-xs underline" onClick={() => run("underline")}>U</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => run("insertUnorderedList")}>List</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => run("insertOrderedList")}>1.</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => run("formatBlock", "<blockquote>")}>Quote</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => { const href = window.prompt("Link URL"); if (href) run("createLink", href); }}>Link</button>
        <label className="border px-2 py-1 text-xs">Image<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) addImage(file); event.target.value = ""; }} /></label>
        <button type="button" className="border px-2 py-1 text-xs" onClick={addVideo}>YouTube</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => run("undo")}>Undo</button>
        <button type="button" className="border px-2 py-1 text-xs" onClick={() => run("redo")}>Redo</button>
      </div>
      <div
        ref={ref}
        className="editor story min-h-72 px-3 py-3"
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder="Write the story in Hindi or English"
        onInput={sync}
        suppressContentEditableWarning
      />
      {note ? <p className="border-t border-line px-3 py-2 text-xs text-muted">{note}</p> : null}
    </div>
  );
}
