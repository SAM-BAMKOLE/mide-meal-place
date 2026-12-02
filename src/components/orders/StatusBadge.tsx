import { getPaymentLabel, getStatusLabel } from "@/lib/orders";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-muted text-foreground",
  info: "bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  warning: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  success: "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200",
  danger: "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
};

const statusTones: Record<string, keyof typeof tones> = {
  PENDING_PAYMENT: "warning",
  PAID: "info",
  PREPARING: "info",
  READY: "info",
  COMPLETED: "success",
  CANCELLED: "danger",
  PENDING: "warning",
  SUCCESS: "success",
  FAILED: "danger",
};

export function StatusBadge({
  status,
  type = "order",
}: {
  status: string;
  type?: "order" | "payment";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        tones[statusTones[status] ?? "neutral"],
      )}
    >
      {type === "order" ? getStatusLabel(status) : getPaymentLabel(status)}
    </span>
  );
}
