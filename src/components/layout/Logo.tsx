import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} home`}
      className={cn("whitespace-nowrap text-lg font-bold tracking-tight sm:text-xl", className)}
    >
      <span className="text-primary">Mide&apos;s</span> Meal Place
    </Link>
  );
}
