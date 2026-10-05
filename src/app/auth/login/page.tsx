import type { Metadata } from "next";
import Link from "next/link";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Rushayat account with Google.",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

function safeNextPath(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main className="site-shell py-16">
        <section className="mx-auto max-w-lg">
          <div className="mb-8 text-center">
            <p className="text-sm uppercase tracking-[0.2em]">Your account</p>
            <h1 className="mt-3 text-4xl">
              Welcome <em>back.</em>
            </h1>
            <p className="mt-4">
              Sign in to keep your account, saved pieces and future orders
              together. Guest checkout remains available without an account.
            </p>
          </div>

          <div className="rounded-2xl border p-6">
            <GoogleSignInButton next={next} />
            <p className="mt-5 text-center text-sm">
              Prefer to shop without signing in?{" "}
              <Link href="/shop" className="underline">
                Continue as a guest
              </Link>
            </p>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
