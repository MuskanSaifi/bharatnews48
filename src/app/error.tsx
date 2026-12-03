"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4">
      <h1 className="font-serif text-4xl">Something went wrong.</h1>
      <p className="mt-3 text-muted">The page could not be loaded. Try again in a moment.</p>
      <button type="button" onClick={reset} className="mt-6 w-fit bg-signal px-4 py-2 text-sm font-semibold text-white">Try again</button>
    </main>
  );
}
