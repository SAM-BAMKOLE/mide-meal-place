import { Check, CircleX } from "lucide-react";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/orders";
import { cn } from "@/lib/utils";

const descriptions: Record<string, string> = {
  PENDING_PAYMENT: "We're waiting for your payment to be confirmed.",
  PAID: "We've received your payment.",
  PREPARING: "The kitchen is cooking your meal.",
  READY: "Your order is packed and ready to go out.",
  COMPLETED: "Enjoy your meal!",
};

const steps = ORDER_STATUSES.filter((status) => status !== "CANCELLED");

export function OrderTimeline({ status }: { status: string }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex gap-3 rounded-2xl border border-destructive/30 p-6">
        <CircleX className="size-5 shrink-0 text-destructive" aria-hidden="true" />
        <div>
          <h2 className="font-semibold">This order was cancelled</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Contact us if you have a question about it or about a payment.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = steps.findIndex((step) => step === status);

  return (
    <section className="rounded-2xl border p-6">
      <h2 className="mb-6 text-lg font-semibold">Progress</h2>
      <ol>
        {steps.map((step, index) => {
          // A delivered order has no step still "in progress".
          const isDone = index < currentIndex || status === "COMPLETED";
          const isCurrent = index === currentIndex && !isDone;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-0 left-3 top-6 w-px -translate-x-1/2",
                    isDone ? "bg-primary" : "bg-border",
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border-2 bg-background",
                  (isDone || isCurrent) && "border-primary",
                  isDone && "bg-primary text-primary-foreground",
                )}
              >
                {isDone && <Check className="size-3.5" />}
                {isCurrent && <span className="size-2 animate-pulse rounded-full bg-primary" />}
              </span>
              <div>
                <p
                  className={cn(
                    "text-sm font-medium leading-6",
                    !isDone && !isCurrent && "text-muted-foreground",
                  )}
                >
                  {ORDER_STATUS_LABELS[step]}
                  {isDone && <span className="sr-only"> (done)</span>}
                </p>
                {isCurrent && (
                  <p className="text-sm text-muted-foreground">{descriptions[step]}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
