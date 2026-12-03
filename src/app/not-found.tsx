import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal">404</p>
      <h1 className="mt-2 font-serif text-5xl">This page is not in the newsroom.</h1>
      <p className="mt-4 text-muted">The story may have moved, or the address is wrong.</p>
      <Link href="/" className="mt-6 w-fit bg-ink px-4 py-2 text-sm font-semibold text-white">Back to the homepage</Link>
    </main>
  );
}
