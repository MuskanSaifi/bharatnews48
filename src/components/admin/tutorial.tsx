"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

type Step = {
  title: string;
  body: string;
  shows: string;
  spotlight?: string;
  href?: string;
};

const STEPS: Step[] = [
  {
    title: "Tutorial",
    body: "Next dabate raho. Har step batayega yeh box admin mein kya karta hai, aur website par woh cheez kahan dikhti hai.",
    shows: "Yeh sirf aapke liye hai. Visitors ko tutorial nahi dikhta.",
  },
  {
    title: "Headline",
    body: "Yahan story ka title likho, Hindi ya English. Yahi sabse badi line hoti hai.",
    shows: "Story page ke upar bada title. Featured ho to homepage ki badi photo par bhi yahi headline.",
    spotlight: "[data-tour='headline']",
  },
  {
    title: "Short description",
    body: "Do-teen line ka intro. Poori khabar yahan mat likho.",
    shows: "Homepage ke chhote cards aur Google ke result mein yahi short line aati hai.",
    spotlight: "[data-tour='excerpt']",
  },
  {
    title: "Story",
    body: "Asli khabar yahan. Heading H1 se H6, list, quote, link. Image se photo beech mein lagti hai. YouTube se video story ke andar chalti hai.",
    shows: "Story page ke beech mein, title ke neeche. Hindi Hindi font mein, English English font mein.",
    spotlight: "[data-tour='story']",
  },
  {
    title: "Photo aur video",
    body: "Featured image story ki badi photo hai. Gallery extra photos. YouTube link alag field mein paste karo.",
    shows: "Photo story ke upar aur homepage card par. YouTube story page par chalti hai, aur homepage ke Video news block par poster dikhta hai.",
    spotlight: "[data-tour='media']",
  },
  {
    title: "Right side",
    body: "Language, category, subcategory, state, city, reporter aur tags yahan set hote hain. Status abhi draft hai, iska matlab site par nahi dikh rahi.",
    shows: "Category se homepage ka woh section aur category page. State aur city se rajya aur sheher wali lists.",
    spotlight: "[data-tour='sidebar']",
  },
  {
    title: "Featured, Breaking, Trending",
    body: "Featured badi lead banati hai. Breaking laal ticker. Trending aur Editor's pick apni lists.",
    shows: "Sirf Publish ke baad. Draft par tick lagane se website par kuch nahi aata.",
    spotlight: "[data-tour='flags']",
  },
  {
    title: "Save aur Publish",
    body: "Save draft rakhta hai, sirf admin mein. Publish ke baad hi public site par aati hai. Schedule future time par khud publish karta hai. Preview nayi tab mein dikhata hai.",
    shows: "Publish ke baad homepage, category, search aur /news/slug par.",
    spotlight: "[data-tour='actions']",
  },
  {
    title: "Left menu",
    body: "Baayi taraf Dashboard ginti hai. News saari khabrein. Edit se yahi form khulta hai. Preview nayi tab mein.",
    shows: "Menu khud website par nahi dikhta. Jo yahan publish hota hai, woh site par dikhta hai.",
    spotlight: "[data-tour='nav']",
    href: "/admin",
  },
  {
    title: "Dashboard",
    body: "Published, pending, drafts aur aaj ke visitors. Card par click se wahi list khulti hai. Create news se naya form.",
    shows: "Yeh numbers sirf newsroom ke liye hain, public homepage par nahi.",
    href: "/admin",
  },
  {
    title: "Categories",
    body: "Nayi category, Hindi naam, parent, aur icon upload. Homepage par dikhane ka tick bhi yahin hai.",
    shows: "Icon aur naam homepage ke section heading par. Menu ki category links bhi yahin se aati hain.",
    href: "/admin/categories",
  },
  {
    title: "Homepage layout",
    body: "Ticker, lead, video, newsletter, ads on ya off, aur upar-neeche order.",
    shows: "Jo box on hai wahi public homepage par dikhta hai. Story kaun si aayegi, woh Featured aur category se aati hai.",
    href: "/admin/homepage",
  },
  {
    title: "Breaking aur Live TV",
    body: "Breaking page par alag ticker line. Live TV par YouTube live link.",
    shows: "Ticker menu ke neeche chalti hai. LIVE TV button header mein, aur homepage ka live block.",
    href: "/admin/live",
  },
  {
    title: "Settings",
    body: "Logo, Facebook, YouTube, Instagram, footer aur SEO yahan.",
    shows: "Logo header aur footer. Social icons header, homepage aur footer. Khali legal numbers mat bharo.",
    href: "/admin/settings",
  },
  {
    title: "Ho gaya",
    body: "Ab headline likho, category choose karo, photo lagao, phir Publish. View site se homepage dekho.",
    shows: "Sample stories launch se pehle Dashboard se hata dena.",
    href: "/admin/news/new",
  },
];

export function Tutorial() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const current = STEPS[step];

  useEffect(() => {
    if (!open || !current.spotlight) {
      setBox(null);
      return;
    }
    const place = () => {
      const node = document.querySelector(current.spotlight || "");
      if (!node) {
        setBox(null);
        return;
      }
      const rect = node.getBoundingClientRect();
      setBox({ top: rect.top, left: rect.left, width: rect.width, height: rect.height });
    };
    const node = document.querySelector(current.spotlight);
    node?.scrollIntoView({ block: "center", behavior: "smooth" });
    const timer = window.setTimeout(place, 280);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, step, current.spotlight, pathname]);

  function start() {
    setStep(0);
    setOpen(true);
  }

  const last = step === STEPS.length - 1;
  return (
    <>
      <button type="button" onClick={start} className="bg-signal px-3 py-1.5 text-sm font-bold text-white">Tutorial</button>
      {open ? (
        <>
          {box ? <div className="pointer-events-none fixed z-[60] border-2 border-signal shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" style={{ top: box.top - 6, left: box.left - 6, width: box.width + 12, height: box.height + 12 }} /> : <div className="fixed inset-0 z-[60] bg-black/45" />}
          <div className="fixed right-4 bottom-4 z-[70] w-[min(100%-2rem,420px)] bg-white p-4 shadow-xl">
            <p className="text-xs font-bold tracking-wide text-signal uppercase">Step {step + 1} / {STEPS.length}</p>
            <h2 className="mt-1 text-lg font-extrabold">{current.title}</h2>
            <p className="mt-2 text-sm leading-6">{current.body}</p>
            <p className="mt-3 border-l-4 border-signal bg-[#fff6f6] px-3 py-2 text-sm leading-6"><strong>Website par: </strong>{current.shows}</p>
            {current.href && pathname !== current.href ? <Link href={current.href} className="mt-2 inline-block text-sm font-bold text-signal">Yeh page kholo</Link> : null}
            <div className="mt-4 flex items-center justify-between gap-2">
              <button type="button" className="text-sm text-muted" onClick={() => setOpen(false)}>Band karo</button>
              <span className="flex gap-2">
                <button type="button" className="border border-line px-3 py-1.5 text-sm" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>Back</button>
                <button type="button" className="bg-signal px-3 py-1.5 text-sm font-bold text-white" onClick={() => (last ? setOpen(false) : setStep((value) => value + 1))}>{last ? "Complete" : "Next"}</button>
              </span>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
