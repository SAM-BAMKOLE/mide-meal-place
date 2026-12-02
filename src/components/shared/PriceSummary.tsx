import { cn, formatNaira } from "@/lib/utils";

interface PriceSummaryProps {
  subtotal: number;
  deliveryFee: number;
  total?: number;
  totalLabel?: string;
  className?: string;
}

export function PriceSummary({
  subtotal,
  deliveryFee,
  total = subtotal + deliveryFee,
  totalLabel = "Total",
  className,
}: PriceSummaryProps) {
  return (
    <dl className={cn("space-y-2 text-sm", className)}>
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{formatNaira(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Delivery fee</dt>
        <dd className="tabular-nums">{formatNaira(deliveryFee)}</dd>
      </div>
      <div className="flex justify-between border-t pt-3 text-base font-semibold">
        <dt>{totalLabel}</dt>
        <dd className="tabular-nums">{formatNaira(total)}</dd>
      </div>
    </dl>
  );
}
