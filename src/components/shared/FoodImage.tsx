import Image from "next/image";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

interface FoodImageProps {
  src?: string | null;
  alt: string;
  /** Rendered width, so Next.js can pick the right file size. */
  sizes: string;
  className?: string;
}

/** Fills its parent, which must be `relative` and have a size. */
export function FoodImage({ src, alt, sizes, className }: FoodImageProps) {
  if (!src) {
    return (
      <div className="flex size-full items-center justify-center" aria-hidden="true">
        <UtensilsCrossed className="size-1/4 max-h-10 text-muted-foreground/40" />
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} />;
}
