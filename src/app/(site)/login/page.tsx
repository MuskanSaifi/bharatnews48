import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="mx-auto flex max-w-6xl justify-center px-4 py-12">
      <LoginForm showDevHint={process.env.NODE_ENV !== "production"} />
    </div>
  );
}
