"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminBtn, adminInput } from "@/components/admin/ui";
import { ErrorNote } from "@/components/form";
import { CheckIcon } from "@/components/icons";
import { errorMessage } from "@/lib/api";
import { useAdmin } from "@/lib/admin";

const highlights = [
  "Follow every order from payment to delivery",
  "Keep products, prices and stock up to date",
  "See sales and customers at a glance",
];

function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-400 text-xl font-bold text-slate-900">S</span>
      <div className="leading-tight">
        <p className={`text-lg font-semibold ${dark ? "text-white" : "text-slate-900"}`}>ShopEase</p>
        <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>Admin console</p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  const { admin, ready, login } = useAdmin();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ready && admin) router.replace("/admin");
  }, [ready, admin, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace("/admin");
    } catch (err) {
      setError(errorMessage(err, "Sign in failed"));
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative"><Brand dark /></div>

        <div className="relative">
          <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-tight">Run your store from one place.</h2>
          <ul className="mt-8 space-y-4">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-3 text-slate-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-300">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-slate-500">© {new Date().getFullYear()} ShopEase</p>
      </section>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Brand /></div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in to admin</h1>
          <p className="mt-1 text-sm text-slate-500">Use your administrator account to continue.</p>

          <div className="mt-8 space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={`${adminInput} mt-1.5 h-11`} />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Password
              <div className="relative mt-1.5">
                <input
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${adminInput} h-11 pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-900"
                >
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <ErrorNote message={error} />

            <button type="submit" disabled={loading} className={`${adminBtn} h-11 w-full`}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-slate-500">
            <Link href="/" className="font-medium text-slate-700 underline-offset-4 hover:underline">← Back to the store</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
