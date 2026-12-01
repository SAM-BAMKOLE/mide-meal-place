"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuantityStepperProps {
  itemName: string;
  quantity: number;
  onChange: (quantity: number) => void;
  onRemove: () => void;
}

/** At a quantity of 1, the minus button becomes an explicit remove button. */
export function QuantityStepper({ itemName, quantity, onChange, onRemove }: QuantityStepperProps) {
  const isLast = quantity <= 1;

  return (
    <div className="inline-flex items-center gap-1 rounded-full border p-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => (isLast ? onRemove() : onChange(quantity - 1))}
        aria-label={isLast ? `Remove ${itemName}` : `Decrease ${itemName} quantity`}
      >
        {isLast ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
      </Button>
      <span className="min-w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 rounded-full"
        onClick={() => onChange(quantity + 1)}
        aria-label={`Increase ${itemName} quantity`}
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}
