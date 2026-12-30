"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorNote, Field, inputClass, primaryBtn } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { errorMessage } from "@/lib/api";
import { useStore } from "@/lib/store";

export default function LoginPage() {
  const { login } = useStore();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password, remember);
      router.push("/account");
    } catch (err) {
      setError(errorMessage(err, "Sign in failed"));
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-neutral-200 p-8 shadow-sm">
        <h1 className="text-center text-3xl font-semibold tracking-tight">Login</h1>

        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <Field label="Email">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email id"
              className={inputClass}
            />
          </Field>

          <Field label="Password">
            <PasswordField value={password} onChange={setPassword} />
          </Field>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-neutral-800"
              />
              Remember me
            </label>
            <Link href="/forgot-password" className="font-medium underline-offset-4 hover:underline">
              Forgot password?
            </Link>
          </div>

          <ErrorNote message={error} />

          <button type="submit" disabled={loading || !email || !password} className={`${primaryBtn} h-12 w-full`}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm">
          <p className="text-neutral-600">Don&apos;t have an account?</p>
          <Link href="/register" className="mt-1 inline-block font-semibold underline-offset-4 hover:underline">
            Register now
          </Link>
        </div>
      </div>
    </main>
  );
}
