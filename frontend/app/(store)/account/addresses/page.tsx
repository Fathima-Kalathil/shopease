"use client";

import { useState } from "react";
import { useConfirm } from "@/components/confirm-dialog";
import { ErrorNote, Field, inputClass, inputErrorClass, Loading, outlineBtn, primaryBtn } from "@/components/form";
import { TrashIcon } from "@/components/icons";
import { PhoneField } from "@/components/phone-field";
import { Address, api, EMIRATES, errorMessage, formatPhone, nameError, phoneError } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useStore } from "@/lib/store";

type Form = { label: "Home" | "Work" | "Other"; name: string; phone: string; line1: string; city: string; state: string };
type Errors = Partial<Record<"name" | "phone" | "line1" | "city" | "state", string>>;

const blank: Form = { label: "Home", name: "", phone: "+971", line1: "", city: "", state: "" };

export default function AddressesPage() {
  const { token, user, notify } = useStore();
  const confirm = useConfirm();
  const { data: addresses, loading, reload } = useFetch<Address[]>("/addresses", token);
  const [form, setForm] = useState<Form>(blank);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const cls = (key: keyof Errors) => (errors[key] ? inputErrorClass : inputClass);

  const open = () => {
    setForm({ ...blank, name: user?.name ?? "", phone: user?.phone ?? "+971" });
    setErrors({});
    setError("");
    setShowForm(true);
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const found: Errors = {
      name: nameError(form.name, "Name"),
      phone: phoneError(form.phone),
      line1: form.line1.trim().length >= 10 ? "" : "Please enter the full address (building, street and area).",
      city: form.city.trim().length >= 2 ? "" : "City is required.",
      state: form.state ? "" : "Please choose an emirate.",
    };
    (Object.keys(found) as (keyof Errors)[]).forEach((k) => {
      if (!found[k]) delete found[k];
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await api("/addresses", {
        method: "POST",
        token,
        body: { ...form, name: form.name.trim(), line1: form.line1.trim(), city: form.city.trim() },
      });
      setShowForm(false);
      reload();
      notify("Address saved");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const makeDefault = async (a: Address) => {
    try {
      await api(`/addresses/${a.id}`, {
        method: "PUT",
        token,
        body: {
          label: ["Home", "Work", "Other"].includes(a.label) ? a.label : "Other",
          name: a.name,
          phone: a.phone,
          line1: a.line1,
          city: a.city,
          state: a.state,
          is_default: true,
        },
      });
      reload();
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  const remove = async (a: Address) => {
    const ok = await confirm({
      title: `Remove your ${a.label} address?`,
      message: `${a.line1}, ${a.city} will be removed from your saved addresses.`,
      confirmLabel: "Remove address",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`/addresses/${a.id}`, { method: "DELETE", token });
      reload();
      notify("Address removed");
    } catch (err) {
      notify(errorMessage(err), "error");
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Addresses</h1>
        {!showForm && <button type="button" onClick={open} className={primaryBtn}>Add address</button>}
      </div>

      {showForm && (
        <form onSubmit={add} noValidate className="mt-6 grid max-w-xl gap-4 rounded-lg border border-neutral-200 p-5 sm:grid-cols-2">
          <fieldset className="flex gap-6 text-sm sm:col-span-2">
            <legend className="sr-only">Address type</legend>
            {(["Home", "Work", "Other"] as const).map((l) => (
              <label key={l} className="flex items-center gap-2">
                <input type="radio" name="label" checked={form.label === l} onChange={() => set("label", l)} className="h-4 w-4 accent-neutral-800" />
                {l}
              </label>
            ))}
          </fieldset>

          <div className="sm:col-span-2">
            <Field label="Name" required error={errors.name}>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} className={cls("name")} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Address" required error={errors.line1}>
              <input value={form.line1} onChange={(e) => set("line1", e.target.value)} placeholder="Building, street and area" className={cls("line1")} />
            </Field>
          </div>

          <Field label="City" required error={errors.city}>
            <input value={form.city} onChange={(e) => set("city", e.target.value)} className={cls("city")} />
          </Field>
          <Field label="Emirate" required error={errors.state}>
            <select value={form.state} onChange={(e) => set("state", e.target.value)} className={cls("state")}>
              <option value="">Select emirate</option>
              {EMIRATES.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </Field>

          <div className="sm:col-span-2">
            <p className="text-sm font-medium text-neutral-800">Phone<span className="ml-0.5 text-red-500">*</span></p>
            <div className="mt-1"><PhoneField value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} /></div>
          </div>

          <div className="sm:col-span-2"><ErrorNote message={error} /></div>
          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" disabled={saving} className={primaryBtn}>{saving ? "Saving..." : "Save address"}</button>
            <button type="button" onClick={() => setShowForm(false)} className={outlineBtn}>Cancel</button>
          </div>
        </form>
      )}

      {addresses && addresses.length === 0 && !showForm ? (
        <p className="mt-6 rounded-lg border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
          No saved addresses yet. Add one to check out faster.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses?.map((a) => (
            <li key={a.id} className="rounded-lg border border-neutral-200 p-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{a.label}</p>
                {a.is_default && <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium">Default</span>}
              </div>
              <p className="mt-2 text-sm text-neutral-700">{a.name} · {formatPhone(a.phone)}</p>
              <p className="text-sm text-neutral-700">{[a.line1, a.city, a.state].filter(Boolean).join(", ")}</p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                {!a.is_default && (
                  <button type="button" onClick={() => makeDefault(a)} className="underline underline-offset-4">Make default</button>
                )}
                <button type="button" onClick={() => remove(a)} className="flex items-center gap-1 text-red-600 hover:underline">
                  <TrashIcon className="h-4 w-4" /> Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
