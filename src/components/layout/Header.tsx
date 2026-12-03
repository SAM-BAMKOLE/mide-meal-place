"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useSession } from "@/lib/auth/client"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"
import { CartIcon } from "./CartIcon"
import { Logo } from "./Logo"
import { UserMenu } from "./UserMenu"

export function Header() {
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)
  const closeMenu = () => setIsMenuOpen(false)
  const isSignedOut = !isPending && !session

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.name}
              </Link>
            ))}
            {(session?.user as { role?: string })?.role === "ADMIN" && (
              <Link
                href="/admin"
                aria-current={isActive("/admin") ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive("/admin")
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <CartIcon />

          {/* Placeholder while the session loads, so sign-in buttons don't flash. */}
          {isPending && (
            <div className="size-9 animate-pulse rounded-full bg-muted" />
          )}
          {session && <UserMenu />}

          {isSignedOut && (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/signin"
                className={cn(
                  buttonVariants({ variant: "ghost" }),
                  "h-10 rounded-full px-4"
                )}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className={cn(buttonVariants(), "h-10 rounded-full px-5")}
              >
                Sign up
              </Link>
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-full md:hidden"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="right" className="gap-0">
          <SheetHeader className="border-b px-6 py-5">
            <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Site navigation
            </SheetDescription>
          </SheetHeader>

          <nav aria-label="Mobile" className="flex flex-col gap-1 p-3">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3 py-3 text-base font-medium",
                  isActive(item.href) ? "bg-muted" : "text-muted-foreground"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {isSignedOut && (
            <div className="mt-auto flex flex-col gap-3 border-t p-6">
              <Link
                href="/signup"
                onClick={closeMenu}
                className={cn(buttonVariants(), "h-11 w-full rounded-full")}
              >
                Sign up
              </Link>
              <Link
                href="/signin"
                onClick={closeMenu}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 w-full rounded-full"
                )}
              >
                Sign in
              </Link>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </header>
  )
}
