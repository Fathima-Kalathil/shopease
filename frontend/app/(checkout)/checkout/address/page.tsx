"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorNote, Field, inputClass, inputErrorClass, Loading, primaryBtn } from "@/components/form";
import { OrderOverview } from "@/components/order-overview";
import { PhoneField } from "@/components/phone-field";
import { Address, api, EMIRATES, errorMessage, formatPhone, nameError, phoneError } from "@/lib/api";
import { CHECKOUT_KEY, CheckoutAddress } from "@/lib/checkout";
import { useFetch } from "@/lib/hooks";
import { useRequireUser } from "@/lib/store";

type Draft = { label: "Home" | "Work"; name: string | null; phone: string | null; line1: string; city: string; state: string };
type Errors = Partial<Record<"name" | "phone" | "line1" | "city" | "state", string>>;

export default function AddressStep() {
  const { user, token, ready, cart } = useRequireUser();
  const router = useRouter();
  const { data: saved, loading } = useFetch<Address[]>("/addresses", token);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Draft>({ label: "Home", name: null, phone: null, line1: "", city: "", state: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [saveIt, setSaveIt] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready || !user || loading) return <Loading />;

  if (cart.items.length === 0) {
    return (
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Link href="/products" className={`${primaryBtn} mt-6`}>Browse products</Link>
      </main>
    );
  }

  const list = saved ?? [];
  const showForm = adding || list.length === 0;
  const activeId = selectedId ?? (list.find((a) => a.is_default) ?? list[0])?.id ?? null;
  const name = draft.name ?? user.name;
  const phone = draft.phone ?? user.phone ?? "+971";

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const cls = (key: keyof Errors) => (errors[key] ? inputErrorClass : inputClass);

  const next = async () => {
    setError("");
    let address: CheckoutAddress;

    if (showForm) {
      const found: Errors = {
        name: nameError(name, "Name"),
        phone: phoneError(phone),
        line1: draft.line1.trim().length >= 10 ? "" : "Please enter the full address (building, street and area).",
        city: draft.city.trim().length >= 2 ? "" : "City is required.",
        state: draft.state ? "" : "Please choose an emirate.",
      };
      (Object.keys(found) as (keyof Errors)[]).forEach((k) => {
        if (!found[k]) delete found[k];
      });
      setErrors(found);
      if (Object.keys(found).length > 0) return;

      address = { name: name.trim(), phone, line1: draft.line1.trim(), city: draft.city.trim(), state: draft.state };

      if (saveIt) {
        setBusy(true);
        try {
          await api("/addresses", {
            method: "POST",
            token,
            body: { label: draft.label, ...address, is_default: list.length === 0 },
          });
        } catch (e) {
          setError(errorMessage(e));
          setBusy(false);
          return;
        }
      }
    } else {
      const a = list.find((x) => x.id === activeId);
      if (!a) {
        setError("Please choose a delivery address.");
        return;
      }
      address = { name: a.name, phone: a.phone, line1: a.line1, city: a.city, state: a.state ?? "" };
    }

    sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify(address));
    router.push("/checkout/payment");
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Delivery address</h1>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <section className="rounded-lg border border-neutral-200 bg-white p-6">
          {!showForm ? (
            <>
              <h2 className="text-lg font-semibold">Choose where to deliver</h2>
              <ul className="mt-4 space-y-3">
                {list.map((a) => (
                  <li key={a.id}>
                    <label className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${activeId === a.id ? "border-neutral-800 bg-neutral-50" : "border-neutral-200"}`}>
                      <input type="radio" name="address" checked={activeId === a.id} onChange={() => setSelectedId(a.id)} className="mt-1 h-4 w-4 accent-neutral-800" />
                      <span className="text-sm">
                        <span className="font-semibold">{a.label}</span>
                        {a.is_default && <span className="ml-2 rounded-full bg-neutral-200 px-2 py-0.5 text-xs">Default</span>}
                        <span className="mt-1 block">{a.name} · {formatPhone(a.phone)}</span>
                        <span className="block text-neutral-600">{[a.line1, a.city, a.state].filter(Boolean).join(", ")}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => setAdding(true)} className="mt-4 text-sm font-medium underline underline-offset-4">
                + Add a new address
              </button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">Shipping address</h2>

              <fieldset className="mt-4 flex gap-6 text-sm">
                <legend className="sr-only">Address type</legend>
                {(["Home", "Work"] as const).map((l) => (
                  <label key={l} className="flex items-center gap-2">
                    <input type="radio" name="label" checked={draft.label === l} onChange={() => set("label", l)} className="h-4 w-4 accent-neutral-800" />
                    {l}
                  </label>
                ))}
              </fieldset>

              <div className="mt-4 space-y-4">
                <Field label="Name" required error={errors.name}>
                  <input value={name} onChange={(e) => set("name", e.target.value)} placeholder="Full name" autoComplete="name" className={cls("name")} />
                </Field>

                <Field label="Address" required error={errors.line1}>
                  <textarea
                    value={draft.line1}
                    onChange={(e) => set("line1", e.target.value)}
                    rows={3}
                    placeholder="Building, street and area"
                    autoComplete="street-address"
                    className={`w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:border-neutral-700 ${errors.line1 ? "border-red-500" : "border-neutral-300"}`}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="City" required error={errors.city}>
                    <input value={draft.city} onChange={(e) => set("city", e.target.value)} placeholder="City" autoComplete="address-level2" className={cls("city")} />
                  </Field>
                  <Field label="Emirate" required error={errors.state}>
                    <select value={draft.state} onChange={(e) => set("state", e.target.value)} className={cls("state")}>
                      <option value="">Select emirate</option>
                      {EMIRATES.map((s) => (<option key={s} value={s}>{s}</option>))}
                    </select>
                  </Field>
                </div>

                <Field label="Country">
                  <input value="United Arab Emirates" disabled className={`${inputClass} bg-neutral-50 text-neutral-500`} />
                </Field>

                <div>
                  <p className="mb-3 flex items-center gap-3 text-sm font-medium text-neutral-700">
                    Delivery contact <span className="h-px flex-1 bg-neutral-200" aria-hidden />
                  </p>
                  <p className="text-sm font-medium text-neutral-800">Phone<span className="ml-0.5 text-red-500">*</span></p>
                  <div className="mt-1">
                    <PhoneField value={phone} onChange={(v) => set("phone", v)} error={errors.phone} />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={saveIt} onChange={(e) => setSaveIt(e.target.checked)} className="h-4 w-4 accent-neutral-800" />
                  Save this address for next time
                </label>
              </div>

              {list.length > 0 && (
                <button type="button" onClick={() => { setAdding(false); setErrors({}); }} className="mt-4 text-sm underline underline-offset-4">
                  ← Use a saved address instead
                </button>
              )}
            </>
          )}

          <div className="mt-4"><ErrorNote message={error} /></div>
        </section>

        <OrderOverview cart={cart}>
          <button type="button" onClick={next} disabled={busy} className={`${primaryBtn} h-12 w-full`}>
            {busy ? "Saving..." : "Continue to payment"}
          </button>
          <Link href="/cart" className="block text-center text-sm text-neutral-600 underline-offset-4 hover:underline">
            ← Back to cart
          </Link>
        </OrderOverview>
      </div>
    </main>
  );
}
