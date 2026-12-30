"use client";

import { useMemo, useSyncExternalStore } from "react";

/** The address picked in step 2 is kept for the browser tab only, until the order is placed. */
export type CheckoutAddress = {
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
};

export const CHECKOUT_KEY = "shopease_checkout_address";

export const formatAddress = (a: Pick<CheckoutAddress, "line1" | "city" | "state">) =>
  [a.line1, a.city, a.state, "United Arab Emirates"].filter(Boolean).join(", ");

const subscribe = () => () => {};

/**
 * undefined = still loading (server render), null = nothing saved, object = the saved address.
 */
export function useCheckoutAddress(): CheckoutAddress | null | undefined {
  const raw = useSyncExternalStore<string | null>(
    subscribe,
    () => sessionStorage.getItem(CHECKOUT_KEY) ?? "",
    () => null
  );

  return useMemo(() => {
    if (raw === null) return undefined;
    if (raw === "") return null;
    try {
      return JSON.parse(raw) as CheckoutAddress;
    } catch {
      return null;
    }
  }, [raw]);
}
