"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";

/** Loads data from the API once a token is available, and again when `reload()` is called. */
export function useFetch<T>(path: string | null, token: string | null | undefined) {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<{ key: string; error: string } | null>(null);
  const [tick, setTick] = useState(0);

  const key = path && token ? `${path}|${token}|${tick}` : null;

  useEffect(() => {
    if (!key || !path || !token) return;
    let cancelled = false;
    api<T>(path, { token })
      .then((d) => {
        if (cancelled) return;
        setData(d);
        setMeta({ key, error: "" });
      })
      .catch((e) => {
        if (!cancelled) setMeta({ key, error: errorMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [key, path, token]);

  const loading = key === null ? Boolean(path) : meta?.key !== key;
  const error = key !== null && meta?.key === key ? meta.error : "";

  return { data, setData, error, loading, reload: () => setTick((t) => t + 1) };
}
