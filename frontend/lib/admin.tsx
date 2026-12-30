"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, User } from "@/lib/api";

const KEY = "shopease_admin_token";

type AdminState = {
  admin: User | null;
  token: string | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AdminContext = createContext<AdminState | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const clear = useCallback(() => {
    localStorage.removeItem(KEY);
    setAdmin(null);
    setToken(null);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (!saved) {
      queueMicrotask(() => setReady(true));
      return;
    }
    let cancelled = false;
    api<User>("/me", { token: saved })
      .then((me) => {
        if (cancelled) return;
        if (me.role === "admin") {
          setAdmin(me);
          setToken(saved);
        } else {
          clear();
        }
      })
      .catch(() => {
        if (!cancelled) clear();
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [clear]);

  const login = async (email: string, password: string) => {
    const res = await api<{ user: User; token: string }>("/login", {
      method: "POST",
      body: { email, password },
    });

    if (res.user.role !== "admin") {
      await api("/logout", { method: "POST", token: res.token }).catch(() => {});
      throw new Error("This account does not have admin access.");
    }

    localStorage.setItem(KEY, res.token);
    setAdmin(res.user);
    setToken(res.token);
  };

  const logout = async () => {
    if (token) await api("/logout", { method: "POST", token }).catch(() => {});
    clear();
  };

  return (
    <AdminContext.Provider value={{ admin, token, ready, login, logout }}>{children}</AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
