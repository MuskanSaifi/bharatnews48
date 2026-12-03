import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Newsroom sign in", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f9] px-4 py-8">
      <LoginForm showDevHint={process.env.NODE_ENV !== "production"} />
    </main>
  );
}
