"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { passwordStrength } from "@/lib/api";

const labels = ["", "Weak", "Medium", "Strong"];
const colors = ["", "bg-red-500", "bg-amber-500", "bg-green-600"];

export function PasswordField({
  value,
  onChange,
  placeholder = "Password",
  autoComplete = "current-password",
  meter = false,
  error,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  meter?: boolean;
  error?: string;
  id?: string;
}) {
  const [show, setShow] = useState(false);
  const strength = passwordStrength(value);

  return (
    <div>
      <div
        className={`flex h-11 overflow-hidden rounded-md border bg-white focus-within:border-neutral-700 ${
          error ? "border-red-500" : "border-neutral-300"
        }`}
      >
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 px-3 text-sm outline-none"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="flex w-12 items-center justify-center border-l border-neutral-300 text-neutral-700 hover:bg-neutral-50"
        >
          {show ? <EyeIcon className="h-5 w-5" /> : <EyeOffIcon className="h-5 w-5" />}
        </button>
      </div>

      {meter && value && (
        <div className="mt-2">
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= strength ? colors[strength] : "bg-neutral-200"}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Password strength: <span className="font-medium text-neutral-700">{labels[strength]}</span>. Use at least 8
            characters with letters and numbers.
          </p>
        </div>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
