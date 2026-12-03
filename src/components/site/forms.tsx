"use client";

import { useActionState } from "react";
import { commentAction, contactAction, newsletterAction, registerAction } from "@/server/actions";
import { t } from "@/lib/i18n";
import type { Language } from "@/lib/types";

function Note({ error, message }: { error?: string; message?: string }) {
  if (error) return <p className="text-sm text-signal" role="alert">{error}</p>;
  if (message) return <p className="text-sm text-emerald-700" role="status">{message}</p>;
  return null;
}

export function NewsletterForm({ lang, compact = false, channel = false }: { lang: Language; compact?: boolean; channel?: boolean }) {
  const [state, action, pending] = useActionState(newsletterAction, { error: "", message: "" });
  const fieldId = channel ? "nl-email-channel" : compact ? "nl-email-c" : "nl-email";
  return (
    <form action={action} className={channel ? "flex h-full flex-col justify-center bg-[#C10907] p-5 text-white" : compact ? "border border-line bg-card p-4" : "bg-ink p-6 text-white"}>
      <h2 className={`${channel ? "text-xl font-bold leading-snug" : "font-serif text-3xl"} ${compact ? "text-ink" : ""}`}>{channel ? (lang === "hi" ? "ताजा खबरों के लिए सब्सक्राइब करें" : "Subscribe for the latest news") : t(lang, "newsletterTitle")}</h2>
      {channel ? null : <p className={`mt-2 text-sm ${compact ? "text-muted" : "text-white/70"}`}>{t(lang, "newsletterBody")}</p>}
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <input type="hidden" name="language" value={lang} />
      <label className="sr-only" htmlFor={fieldId}>{t(lang, "email")}</label>
      <div className={`${channel ? "mt-4" : "mt-1"} flex gap-2`}>
        <input id={fieldId} name="email" type="email" required placeholder={lang === "hi" ? "अपना ईमेल दर्ज करें..." : "Enter your email"} className="w-full border border-white/30 bg-white px-3 py-2 text-sm text-ink" />
        <button disabled={pending} className="shrink-0 bg-[#111] px-3 py-2 text-sm font-semibold text-white">{pending ? "…" : lang === "hi" ? "सब्सक्राइब" : t(lang, "subscribe")}</button>
      </div>
      <div className="mt-2"><Note error={state.error} message={state.message} /></div>
    </form>
  );
}

export function ContactForm({ subject = "" }: { subject?: string }) {
  const [state, action, pending] = useActionState(contactAction, { error: "", message: "" });
  return (
    <form action={action} className="grid gap-3 border border-line bg-card p-4">
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <label className="text-sm">Name<input name="name" required className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Email<input name="email" type="email" required className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Phone<input name="phone" className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Subject<input name="subject" required defaultValue={subject} className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Message<textarea name="message" required minLength={10} rows={5} className="mt-1 w-full border border-line px-3 py-2" /></label>
      <button disabled={pending} className="w-fit bg-ink px-4 py-2 text-sm font-semibold text-white">{pending ? "Sending…" : "Send message"}</button>
      <Note error={state.error} message={state.message} />
    </form>
  );
}

export function CommentForm({ articleId, lang }: { articleId: string; lang: Language }) {
  const [state, action, pending] = useActionState(commentAction, { error: "", message: "" });
  return (
    <form action={action} className="mt-4 grid gap-3">
      <input type="hidden" name="articleId" value={articleId} />
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Name<input name="name" required className="mt-1 w-full border border-line bg-white px-3 py-2" /></label>
        <label className="text-sm">Email<input name="email" type="email" required className="mt-1 w-full border border-line bg-white px-3 py-2" /></label>
      </div>
      <label className="text-sm">{t(lang, "commentCta")}<textarea name="body" required minLength={4} rows={4} className="mt-1 w-full border border-line bg-white px-3 py-2" /></label>
      <button disabled={pending} className="w-fit bg-signal px-4 py-2 text-sm font-semibold text-white">{pending ? "…" : "Submit comment"}</button>
      <Note error={state.error} message={state.message} />
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, { error: "", message: "" });
  return (
    <form action={action} className="grid gap-3">
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <label className="text-sm">Name<input name="name" required className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Email<input name="email" type="email" required className="mt-1 w-full border border-line px-3 py-2" /></label>
      <label className="text-sm">Password<input name="password" type="password" required minLength={8} className="mt-1 w-full border border-line px-3 py-2" /></label>
      <p className="text-xs text-muted">At least 8 characters, with a letter and a number.</p>
      <button disabled={pending} className="w-fit bg-ink px-4 py-2 text-sm font-semibold text-white">{pending ? "…" : "Create account"}</button>
      <Note error={state.error} message={state.message} />
    </form>
  );
}
