"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Cart, Product, User } from "@/lib/api";

const TOKEN_KEY = "shopease_token";
const emptyCart: Cart = { items: [], count: 0, subtotal: 0 };

// "Remember me" keeps the login across browser restarts (localStorage).
// Without it the login lasts until the browser tab is closed (sessionStorage).
const readToken = () => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
const saveToken = (t: string, remember: boolean) => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, t);
};
const dropToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};

type ToastState = { message: string; type: "success" | "error" } | null;

type Store = {
  user: User | null;
  token: string | null;
  ready: boolean;
  cart: Cart;
  wishlist: Product[];
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateCartItem: (id: number, quantity: number) => Promise<void>;
  removeCartItem: (id: number) => Promise<void>;
  refreshCart: () => Promise<void>;
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<void>;
  notify: (message: string, type?: "success" | "error") => void;
};

type Session = [User, Cart, Product[]];

const fetchSession = (t: string): Promise<Session> =>
  Promise.all([
    api<User>("/me", { token: t }),
    api<Cart>("/cart", { token: t }),
    api<Product[]>("/wishlist", { token: t }),
  ]);

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const clearSession = useCallback(() => {
    dropToken();
    setUser(null);
    setToken(null);
    setCart(emptyCart);
    setWishlist([]);
  }, []);

  const applySession = useCallback((t: string, [me, c, w]: Session) => {
    setUser(me);
    setToken(t);
    setCart(c);
    setWishlist(w);
  }, []);

  useEffect(() => {
    const saved = readToken();
    if (!saved) {
      queueMicrotask(() => setReady(true));
      return;
    }
    let cancelled = false;
    fetchSession(saved)
      .then((s) => {
        if (!cancelled) applySession(saved, s);
      })
      .catch(() => {
        if (!cancelled) clearSession();
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [applySession, clearSession]);

  const establish = async (t: string, remember: boolean) => {
    applySession(t, await fetchSession(t));
    saveToken(t, remember);
  };

  const login = async (email: string, password: string, remember = true) => {
    const res = await api<{ user: User; token: string }>("/login", {
      method: "POST",
      body: { email, password },
    });
    await establish(res.token, remember);
  };

  const register: Store["register"] = async ({ name, email, phone, password }) => {
    const res = await api<{ user: User; token: string }>("/register", {
      method: "POST",
      body: { name, email, phone, password },
    });
    await establish(res.token, true);
  };

  const logout = async () => {
    if (token) await api("/logout", { method: "POST", token }).catch(() => {});
    clearSession();
  };

  const needToken = () => {
    if (!token) throw new Error("Please sign in to continue.");
    return token;
  };

  const addToCart = async (productId: number, quantity = 1) => {
    setCart(
      await api<Cart>("/cart", {
        method: "POST",
        token: needToken(),
        body: { product_id: productId, quantity },
      })
    );
  };

  const updateCartItem = async (id: number, quantity: number) => {
    setCart(await api<Cart>(`/cart/${id}`, { method: "PATCH", token: needToken(), body: { quantity } }));
  };

  const removeCartItem = async (id: number) => {
    setCart(await api<Cart>(`/cart/${id}`, { method: "DELETE", token: needToken() }));
  };

  const refreshCart = async () => {
    setCart(await api<Cart>("/cart", { token: needToken() }));
  };

  const isWishlisted = (productId: number) => wishlist.some((p) => p.id === productId);

  const toggleWishlist = async (productId: number) => {
    const t = needToken();
    const res = await api<{ wishlisted: boolean }>(`/wishlist/${productId}`, { method: "POST", token: t });
    setWishlist(await api<Product[]>("/wishlist", { token: t }));
    notify(res.wishlisted ? "Added to your wishlist" : "Removed from your wishlist");
  };

  return (
    <StoreContext.Provider
      value={{
        user, token, ready, cart, wishlist,
        login, register, logout, setUser,
        addToCart, updateCartItem, removeCartItem, refreshCart,
        isWishlisted, toggleWishlist, notify,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-md px-5 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === "error" ? "bg-red-600" : "bg-neutral-800"
          }`}
        >
          {toast.message}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

/** Use on pages that need a signed-in customer: sends guests to the sign-in page. */
export function useRequireUser() {
  const store = useStore();
  const router = useRouter();

  useEffect(() => {
    if (store.ready && !store.user) router.replace("/login");
  }, [store.ready, store.user, router]);

  return store;
}
