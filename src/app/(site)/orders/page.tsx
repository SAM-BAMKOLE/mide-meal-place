import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, ReceiptText } from "lucide-react";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { auth } from "@/lib/auth/auth";
import { formatDateTime, formatOrderNumber } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "@/lib/utils";

export const metadata: Metadata = { title: "My orders" };

export default async function OrdersPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { orderItems: { include: { menuItem: { select: { name: true } } } } },
  });

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No orders yet"
        description="Orders you place while signed in will appear here."
      >
        <ButtonLink href="/menu">Browse the menu</ButtonLink>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader title="My orders" description="Track a current order or look back at past ones." />

      <ul className="space-y-4">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/order/${order.id}`}
              className="flex items-center gap-4 rounded-2xl border p-5 transition-colors hover:bg-muted/50"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-semibold">Order {formatOrderNumber(order.id)}</h2>
                  <StatusBadge status={order.status} />
                </div>
                <p className="mt-2 truncate text-sm">
                  {order.orderItems
                    .map((item) => `${item.quantity} × ${item.menuItem?.name ?? "Dish"}`)
                    .join(", ")}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatDateTime(order.createdAt)} · {formatNaira(Number(order.totalAmount))}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
