"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LayoutDashboard, type LucideIcon, Menu, ReceiptText, Soup, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";

const navigation: { name: string; href: string; icon: LucideIcon }[] = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Orders", href: "/admin/orders", icon: ReceiptText },
  { name: "Menu items", href: "/admin/items", icon: Soup },
  { name: "Categories", href: "/admin/categories", icon: Tags },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {navigation.map((item) => {
        const isActive = item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <item.icon className="size-4" aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ user }: { user: { name: string | null; email: string } }) {
  return (
    <div className="space-y-4 border-t pt-4">
      <Link
        href="/"
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ExternalLink className="size-4" aria-hidden="true" />
        View store
      </Link>
      <div className="px-3">
        <p className="truncate text-sm font-medium">{user.name || "Admin"}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
}

export function AdminShell({
  user,
  children,
}: {
  user: { name: string | null; email: string };
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-8 border-r p-4 lg:flex">
        <Logo className="px-3 pt-2" />
        <div className="flex-1">
          <NavLinks />
        </div>
        <SidebarFooter user={user} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-sm lg:hidden">
          <Logo />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 rounded-full"
            onClick={() => setIsOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu className="size-5" />
          </Button>
        </header>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent side="left" className="gap-0 p-4">
            <SheetHeader className="px-3 pb-6 pt-2">
              <SheetTitle>Admin</SheetTitle>
              <SheetDescription className="sr-only">Admin navigation</SheetDescription>
            </SheetHeader>
            <div className="flex-1">
              <NavLinks onNavigate={() => setIsOpen(false)} />
            </div>
            <SidebarFooter user={user} />
          </SheetContent>
        </Sheet>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
