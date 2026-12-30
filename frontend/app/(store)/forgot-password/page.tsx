"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorNote, Field, inputClass, primaryBtn } from "@/components/form";
import { api, errorMessage } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api<{ message: string; demo_reset_url?: string }>("/forgot-password", {
        method: "POST",
        body: { email: email.trim() },
      });
      setMessage(res.message);
      setDemoUrl(res.demo_reset_url ?? "");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-neutral-200 p-8 shadow-sm">
        <h1 className="text-center text-3xl font-semibold tracking-tight">Forgot password</h1>
        <p className="mt-2 text-center text-sm text-neutral-500">
          Enter your email and we will send you a link to choose a new password.
        </p>

        {message ? (
          <div className="mt-8 space-y-4">
            <p role="status" className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>
            {demoUrl && (
              <div className="rounded-md border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm">
                <p className="font-medium">Demo mode</p>
                <p className="mt-1 text-neutral-600">
                  No email server is connected in this demo, so here is the link that would have been emailed:
                </p>
                <a href={demoUrl} className="mt-2 inline-block break-all font-medium underline underline-offset-2">
                  Open the reset page
                </a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label="Email">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email id" autoComplete="email" className={inputClass} />
            </Field>
            <ErrorNote message={error} />
            <button type="submit" disabled={loading} className={`${primaryBtn} h-12 w-full`}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}

        <p className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm">
          <Link href="/login" className="font-semibold underline-offset-4 hover:underline">Back to login</Link>
        </p>
      </div>
    </main>
  );
}
