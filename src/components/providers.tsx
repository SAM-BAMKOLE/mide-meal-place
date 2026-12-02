"use client"

import { CartProvider } from "@/hooks/use-cart"
import { Toaster } from "sonner"

/**
 * App-wide client providers, used once in `app/layout.tsx`.
 *
 * - Toaster: renders the `toast.success(...)` / `toast.error(...)` messages
 *   used across the site and admin (from `sonner`).
 *
 * If your `@/hooks/use-cart` is built on React context, wrap the children with
 * its provider here, e.g.:
 *
 *   <CartProvider>{children}</CartProvider>
 *
 * Better Auth's `useSession` needs no provider.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CartProvider>{children}</CartProvider>
      <Toaster position="top-center" richColors closeButton />
    </>
  )
}
