"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorNote, Field, inputClass, inputErrorClass, primaryBtn } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { PhoneField } from "@/components/phone-field";
import { errorMessage, nameError, passwordError, phoneError } from "@/lib/api";
import { useStore } from "@/lib/store";

type Errors = Partial<Record<"first" | "last" | "phone" | "email" | "password", string>>;

export default function RegisterPage() {
  const { register } = useStore();
  const router = useRouter();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("+971");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = (): Errors => {
    const found: Errors = {
      first: nameError(first, "First name"),
      last: nameError(last, "Last name"),
      phone: phoneError(phone),
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Enter a valid email address.",
      password: passwordError(password),
    };
    (Object.keys(found) as (keyof Errors)[]).forEach((k) => {
      if (!found[k]) delete found[k];
    });
    return found;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await register({ name: `${first.trim()} ${last.trim()}`, email: email.trim(), phone, password });
      router.push("/account");
    } catch (err) {
      setError(errorMessage(err, "Could not create your account"));
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-xl border border-neutral-200 p-8 shadow-sm">
        <h1 className="text-center text-3xl font-semibold tracking-tight">Register</h1>

        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" required error={errors.first}>
              <input value={first} onChange={(e) => setFirst(e.target.value)} placeholder="First name" autoComplete="given-name" className={errors.first ? inputErrorClass : inputClass} />
            </Field>
            <Field label="Last name" required error={errors.last}>
              <input value={last} onChange={(e) => setLast(e.target.value)} placeholder="Last name" autoComplete="family-name" className={errors.last ? inputErrorClass : inputClass} />
            </Field>
          </div>

          <div>
            <p className="text-sm font-medium text-neutral-800">Mobile no<span className="ml-0.5 text-red-500">*</span></p>
            <div className="mt-1">
              <PhoneField value={phone} onChange={setPhone} error={errors.phone} />
            </div>
          </div>

          <Field label="Email" required error={errors.email}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email id" autoComplete="email" className={errors.email ? inputErrorClass : inputClass} />
          </Field>

          <div>
            <p className="text-sm font-medium text-neutral-800">Password<span className="ml-0.5 text-red-500">*</span></p>
            <div className="mt-1">
              <PasswordField value={password} onChange={setPassword} autoComplete="new-password" meter error={errors.password} />
            </div>
          </div>

          <p className="text-xs text-neutral-600">
            By continuing, I agree to the{" "}
            <Link href="/policy/terms" className="font-medium underline underline-offset-2">Terms &amp; Conditions</Link> and{" "}
            <Link href="/policy/privacy" className="font-medium underline underline-offset-2">Privacy Policy</Link>.
          </p>

          <ErrorNote message={error} />

          <button type="submit" disabled={loading} className={`${primaryBtn} h-12 w-full`}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="mt-8 border-t border-neutral-200 pt-6 text-center text-sm">
          <p className="text-neutral-600">Already have an account?</p>
          <Link href="/login" className="mt-1 inline-block font-semibold underline-offset-4 hover:underline">
            Login now
          </Link>
        </div>
      </div>
    </main>
  );
}
