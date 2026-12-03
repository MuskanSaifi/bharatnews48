import Link from "next/link";
import { RegisterForm } from "@/components/site/forms";

export const metadata = { title: "Register", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-serif text-4xl">Create a reader account</h1>
      <p className="mt-2 text-sm text-muted">Reader accounts can comment. They cannot open the newsroom.</p>
      <div className="mt-4"><RegisterForm /></div>
      <Link href="/login" className="mt-4 inline-block text-sm">Already registered? Sign in</Link>
    </div>
  );
}
