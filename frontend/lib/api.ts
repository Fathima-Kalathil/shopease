export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

/** Change this one line to switch the store currency (for example "USD" or "INR"). */
export const CURRENCY = "AED";

export type Category = { id: number; name: string; slug: string; products_count?: number };

export type Product = {
  id: number;
  category_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  compare_price: string | null;
  stock: number;
  image_url: string | null;
  is_active: boolean;
  category?: Category | null;
};

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  created_at?: string;
  orders_count?: number;
};

export type CartItem = { id: number; quantity: number; product: Product };
export type Cart = { items: CartItem[]; count: number; subtotal: number };

export type OrderItem = { id: number; quantity: number; price: string; product: Product | null };

export type Order = {
  id: number;
  user_id: number;
  total: string;
  status: string;
  payment_status: string;
  payment_method: string | null;
  payment_reference: string | null;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  created_at: string;
  items?: OrderItem[];
  items_count?: number;
  user?: { id: number; name: string; email: string; phone?: string | null };
};

export type Address = {
  id: number;
  label: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string | null;
  is_default: boolean;
};

export type Paginated<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
};

export type Dashboard = {
  totals: {
    orders: number;
    revenue: number;
    customers: number;
    products: number;
    pending_orders: number;
    low_stock: number;
  };
  sales: { date: string; label: string; revenue: number; orders: number; items: number }[];
  recent_orders: Order[];
  top_products: { id: number; name: string; image_url: string | null; sold: string }[];
  low_stock: { id: number; name: string; stock: number; image_url: string | null }[];
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Options = { method?: string; body?: unknown; token?: string | null };

export async function api<T>(path: string, opts: Options = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const firstError = data.errors
      ? (Object.values(data.errors) as string[][])[0]?.[0]
      : undefined;
    throw new ApiError(firstError ?? data.message ?? "Something went wrong. Please try again.", res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const formatPrice = (value: string | number) =>
  new Intl.NumberFormat("en-AE", { style: "currency", currency: CURRENCY }).format(Number(value));

export const discountPercent = (p: Pick<Product, "price" | "compare_price">) => {
  const price = Number(p.price);
  const compare = Number(p.compare_price);
  return compare > price ? Math.round(((compare - price) / compare) * 100) : 0;
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export const errorMessage = (e: unknown, fallback = "Something went wrong.") =>
  e instanceof Error ? e.message : fallback;

// ---------------------------------------------------------------------------
// Validation helpers (the Laravel API enforces the same rules)
// ---------------------------------------------------------------------------

export const EMIRATES = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];

export const COUNTRY_CODES = [
  { code: "+971", name: "UAE", pattern: /^5\d{8}$/, hint: "9 digits starting with 5, for example 50 123 4567" },
  { code: "+91", name: "India", pattern: /^[6-9]\d{9}$/, hint: "10 digits starting with 6 to 9" },
];

/** Splits "+971 50 200 0001" or "+971502000001" into a country code and the digits after it. */
export function splitPhone(value: string | null | undefined): { code: string; number: string } {
  const clean = (value ?? "").replace(/[\s-]/g, "");
  const match = COUNTRY_CODES.find((c) => clean.startsWith(c.code));
  if (match) return { code: match.code, number: clean.slice(match.code.length) };
  return { code: COUNTRY_CODES[0].code, number: clean.replace(/\D/g, "") };
}

export function formatPhone(value: string | null | undefined): string {
  if (!value) return "";
  const { code, number } = splitPhone(value);
  if (!number) return "";
  return code === "+971"
    ? `${code} ${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`.trim()
    : `${code} ${number.slice(0, 5)} ${number.slice(5)}`.trim();
}

/** Returns an error message, or "" when the number is valid. */
export function phoneError(value: string | null | undefined): string {
  const { code, number } = splitPhone(value);
  if (!number) return "Mobile number is required.";
  const country = COUNTRY_CODES.find((c) => c.code === code) ?? COUNTRY_CODES[0];
  return country.pattern.test(number) ? "" : `Enter a valid ${country.name} mobile number (${country.hint}).`;
}

export const nameError = (value: string, label = "Name") => {
  const v = value.trim();
  if (!v) return `${label} is required.`;
  if (v.length < 2) return `${label} must be at least 2 characters.`;
  if (!/^\p{L}[\p{L}\s.'-]*$/u.test(v)) return `${label} can only contain letters, spaces, dots and hyphens.`;
  return "";
};

/** 0 = empty, 1 = weak, 2 = medium, 3 = strong. */
export function passwordStrength(pw: string): number {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score++;
  if (pw.length >= 12 || (/[A-Z]/.test(pw) && /[^A-Za-z0-9]/.test(pw))) score++;
  return Math.max(score, 1);
}

export const passwordError = (pw: string) => {
  if (pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Password must contain at least one letter and one number.";
  return "";
};

export function passesLuhn(number: string): boolean {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Returns an error message, or "" when the expiry (MM/YY) is valid and in the future. */
export function expiryError(value: string, now = new Date()): string {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
  if (!m) return "Enter the expiry as MM/YY.";
  const endOfMonth = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
  return endOfMonth < now ? "This card has expired." : "";
}
