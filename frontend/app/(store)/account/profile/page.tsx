"use client";

import { useState } from "react";
import { ErrorNote, Field, inputClass, inputErrorClass, primaryBtn } from "@/components/form";
import { PhoneField } from "@/components/phone-field";
import { api, errorMessage, nameError, phoneError, splitPhone, User } from "@/lib/api";
import { useStore } from "@/lib/store";

export default function ProfilePage() {
  const { user, token, setUser, notify } = useStore();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ? splitPhone(user.phone).code + splitPhone(user.phone).number : "+971");
  const [nameErr, setNameErr] = useState("");
  const [phoneErr, setPhoneErr] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const n = nameError(name);
    const p = phoneError(phone);
    setNameErr(n);
    setPhoneErr(p);
    if (n || p) return;

    setSaving(true);
    try {
      setUser(await api<User>("/profile", { method: "PUT", token, body: { name: name.trim(), phone } }));
      notify("Profile updated");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
      <form onSubmit={save} noValidate className="mt-6 max-w-md space-y-4">
        <Field label="Full name" required error={nameErr}>
          <input value={name} onChange={(e) => setName(e.target.value)} className={nameErr ? inputErrorClass : inputClass} />
        </Field>
        <Field label="Email" hint="Your email is used to sign in and cannot be changed here.">
          <input value={user.email} disabled className={`${inputClass} bg-neutral-50 text-neutral-500`} />
        </Field>
        <div>
          <p className="text-sm font-medium text-neutral-800">Mobile no<span className="ml-0.5 text-red-500">*</span></p>
          <div className="mt-1"><PhoneField value={phone} onChange={setPhone} error={phoneErr} /></div>
        </div>
        <ErrorNote message={error} />
        <button type="submit" disabled={saving} className={primaryBtn}>{saving ? "Saving..." : "Save changes"}</button>
      </form>
    </div>
  );
}
