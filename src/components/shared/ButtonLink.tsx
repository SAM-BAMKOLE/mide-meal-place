import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ButtonLinkProps = React.ComponentProps<typeof Link> & {
  variant?: "default" | "outline" | "ghost";
};

/** A real link that looks like a button (never nest a <Button> inside a <Link>). */
export function ButtonLink({ variant = "default", className, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant }), "h-11 rounded-full px-6", className)}
      {...props}
    />
  );
}
