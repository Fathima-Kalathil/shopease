"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ErrorNote, Field, Loading, primaryBtn } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { api, errorMessage, passwordError } from "@/lib/api";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  if (!token || !email) {
    return (
      <p className="mt-8 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        This reset link is incomplete. Please request a new one.
      </p>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const problem = passwordError(password) || (password !== confirm ? "The two passwords do not match." : "");
    setFieldError(problem);
    if (problem) return;

    setLoading(true);
    try {
      const res = await api<{ message: string }>("/reset-password", {
        method: "POST",
        body: { email, token, password, password_confirmation: confirm },
      });
      setDone(res.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="mt-8 space-y-4">
        <p role="status" className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{done}</p>
        <Link href="/login" className={`${primaryBtn} h-12 w-full`}>Go to login</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
      <p className="text-sm text-neutral-600">Choosing a new password for <strong>{email}</strong>.</p>
      <Field label="New password" required>
        <PasswordField value={password} onChange={setPassword} autoComplete="new-password" meter error={fieldError} />
      </Field>
      <Field label="Confirm new password" required>
        <PasswordField value={confirm} onChange={setConfirm} autoComplete="new-password" placeholder="Confirm password" />
      </Field>
      <ErrorNote message={error} />
      <button type="submit" disabled={loading} className={`${primaryBtn} h-12 w-full`}>
        {loading ? "Saving..." : "Reset password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-neutral-200 p-8 shadow-sm">
        <h1 className="text-center text-3xl font-semibold tracking-tight">Reset password</h1>
        <Suspense fallback={<Loading />}>
          <ResetForm />
        </Suspense>
      </div>
    </main>
  );
}
