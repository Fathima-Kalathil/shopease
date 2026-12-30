"use client";

import { useState } from "react";
import { ErrorNote, Field, primaryBtn } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { api, errorMessage, passwordError } from "@/lib/api";
import { useStore } from "@/lib/store";

export default function SecurityPage() {
  const { token, notify } = useStore();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [nextErr, setNextErr] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const problem = passwordError(next) || (next !== confirm ? "The two passwords do not match." : "");
    setNextErr(problem);
    if (problem) return;

    setSaving(true);
    try {
      await api("/password", {
        method: "PUT",
        token,
        body: { current_password: current, password: next, password_confirmation: confirm },
      });
      setCurrent("");
      setNext("");
      setConfirm("");
      notify("Password updated");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Security</h1>
      <p className="mt-1 text-sm text-neutral-500">Change the password you use to sign in.</p>
      <form onSubmit={save} noValidate className="mt-6 max-w-md space-y-4">
        <Field label="Current password" required>
          <PasswordField value={current} onChange={setCurrent} />
        </Field>
        <Field label="New password" required>
          <PasswordField value={next} onChange={setNext} autoComplete="new-password" meter error={nextErr} />
        </Field>
        <Field label="Confirm new password" required>
          <PasswordField value={confirm} onChange={setConfirm} autoComplete="new-password" placeholder="Confirm password" />
        </Field>
        <ErrorNote message={error} />
        <button type="submit" disabled={saving} className={primaryBtn}>{saving ? "Updating..." : "Update password"}</button>
      </form>
    </div>
  );
}
