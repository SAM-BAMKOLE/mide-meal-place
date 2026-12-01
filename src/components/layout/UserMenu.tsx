"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth/client";

interface SessionUser {
  name: string | null;
  email: string;
  image?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

function getInitials({ name, email }: SessionUser) {
  const fromName = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");

  return (fromName || email.charAt(0) || "U").toUpperCase();
}

export function UserMenu() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (!session) return null;

  const user = session.user as unknown as SessionUser;

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) throw error;
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Couldn't sign you out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar className="size-9">
          <AvatarImage src={user.image ?? undefined} alt="" />
          <AvatarFallback className="text-xs font-semibold text-foreground">
            {getInitials(user)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2 font-normal">
            <p className="truncate text-sm font-medium text-foreground">
              {user.name || "My account"}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="h-9 cursor-pointer" render={<Link href="/orders" />}>
            <ReceiptText />
            My orders
          </DropdownMenuItem>
          {user.role === "ADMIN" && (
            <DropdownMenuItem className="h-9 cursor-pointer" render={<Link href="/admin" />}>
              <LayoutDashboard />
              Admin dashboard
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 cursor-pointer"
            disabled={isSigningOut}
            onClick={handleSignOut}
          >
            <LogOut />
            {isSigningOut ? "Signing out…" : "Sign out"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
