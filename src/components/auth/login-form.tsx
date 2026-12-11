"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { loginAction } from "@/server/actions";

const DEV_DESKS = process.env.NODE_ENV === "development"
  ? [
      { title: "Super Admin", email: "admin@bharatnews48.local", password: "Admin@48News", detail: "Poora newsroom: news, categories, homepage, users, settings, ads aur SEO." },
      { title: "Editor", email: "editor@bharatnews48.local", password: "Editor@48News", detail: "Khabar likhe, review kare, publish kare. Settings aur users nahi khulte." },
      { title: "Reporter", email: "reporter@bharatnews48.local", password: "Reporter@48News", detail: "Sirf apni draft. Submit kar sakta hai, publish nahi." },
      { title: "SEO", email: "seo@bharatnews48.local", password: "Seo@48News", detail: "Sirf title, description, sitemap aur analytics." },
      { title: "Ads", email: "ads@bharatnews48.local", password: "Ads@48News", detail: "Sirf advertisements aur unki analytics." },
    ]
  : [];

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, { error: "" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [picked, setPicked] = useState("");
  const [onLocalhost, setOnLocalhost] = useState(false);
  useEffect(() => {
    const host = window.location.hostname;
    setOnLocalhost(host === "localhost" || host === "127.0.0.1");
  }, []);
  const showDevHint = onLocalhost && DEV_DESKS.length > 0;
  return (
    <form action={action} className="grid w-full max-w-lg gap-4 border border-line bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/bharat-logo.jpeg" alt="" className="h-14 w-14 rounded-full" />
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-signal uppercase">Bharat News 48</p>
          <h1 className="font-serif text-3xl leading-none">Sign in</h1>
        </div>
      </div>
      <label className="text-sm font-semibold">Email
        <input name="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full border border-line px-3 py-2 font-normal" />
      </label>
      <label className="text-sm font-semibold">Password
        <input name="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full border border-line px-3 py-2 font-normal" />
      </label>
      {state.error ? <p className="text-sm text-signal" role="alert">{state.error}</p> : null}
      <button disabled={pending} className="bg-signal px-4 py-2.5 font-semibold text-white">{pending ? "Signing in…" : "Sign in"}</button>
      <Link href="/register" className="text-sm text-muted">Create a reader account</Link>
      {showDevHint ? (
        <div className="border border-dashed border-line bg-[#fafafa] p-3">
          <p className="text-sm font-bold">Local test accounts</p>
          <p className="mt-1 text-xs leading-5 text-muted">Sirf is computer par. Live site par yeh list nahi aati.</p>
          <ul className="mt-3 grid gap-2">
            {DEV_DESKS.map((desk) => (
              <li key={desk.email}>
                <button
                  type="button"
                  onClick={() => { setEmail(desk.email); setPassword(desk.password); setPicked(desk.email); }}
                  className={`w-full border px-3 py-2 text-left ${picked === desk.email ? "border-signal bg-[#fff5f5]" : "border-line bg-white"}`}
                >
                  <span className="block text-sm font-bold">{desk.title}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">{desk.detail}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </form>
  );
}
