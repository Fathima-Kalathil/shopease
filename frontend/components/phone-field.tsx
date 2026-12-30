"use client";

import { COUNTRY_CODES, splitPhone } from "@/lib/api";

/** Country code + mobile number. The value is a single string such as "+971501234567". */
export function PhoneField({
  value,
  onChange,
  error,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  id?: string;
}) {
  const { code, number } = splitPhone(value);

  return (
    <div>
      <div
        className={`flex h-11 overflow-hidden rounded-md border bg-white focus-within:border-neutral-700 ${
          error ? "border-red-500" : "border-neutral-300"
        }`}
      >
        <select
          aria-label="Country code"
          value={code}
          onChange={(e) => onChange(`${e.target.value}${number}`)}
          className="border-r border-neutral-300 bg-neutral-50 px-2 text-sm outline-none"
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code}
            </option>
          ))}
        </select>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={number}
          onChange={(e) => onChange(`${code}${e.target.value.replace(/\D/g, "").slice(0, 10)}`)}
          placeholder="Enter your mobile number"
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 px-3 text-sm outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
