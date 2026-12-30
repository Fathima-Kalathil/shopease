import type { Metadata } from "next";
import "./globals.css";
import { ConfirmProvider } from "@/components/confirm-dialog";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "ShopEase",
  description: "Shop electronics, fashion, home essentials and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <StoreProvider>
          <ConfirmProvider>{children}</ConfirmProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
