import Link from "next/link";
import { ArrowRight, Banknote, Clock, ReceiptText, type LucideIcon, Users } from "lucide-react";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { PageHeader } from "@/components/shared/PageHeader";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { getDashboardStats } from "@/lib/data/admin";
import { formatDateTime, formatOrderNumber } from "@/lib/orders";
import { formatNaira } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  href?: string;
}

function StatCard({ title, value, trend, icon: Icon, href }: StatCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        {title}
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {trend && <p className="mt-1 text-xs text-muted-foreground">{trend}</p>}
    </>
  );

  const className = "block rounded-2xl border p-6";

  return href ? (
    <Link href={href} className={`${className} transition-colors hover:bg-muted/50`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

export async function AdminDashboardContent() {
  const stats = await getDashboardStats();
  const recentOrders = stats.recentOrders;

  return (
    <>
      <PageHeader
        compact
        title="Dashboard"
        description="How the kitchen is doing."
        action={<ButtonLink href="/admin/items">Add a dish</ButtonLink>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Orders"
          value={stats.totalOrders}
          trend={stats.totalOrderTrend}
          icon={ReceiptText}
          href="/admin/orders"
        />
        <StatCard
          title="Revenue"
          value={formatNaira(Number(stats.totalRevenue))}
          trend={stats.totalRevenueTrend}
          icon={Banknote}
        />
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          trend={stats.customerTrend}
          icon={Users}
        />
        <StatCard
          title="Pending orders"
          value={stats.pendingOrders}
          trend={stats.pendingOrderTrend}
          icon={Clock}
          href="/admin/orders"
        />
      </div>

      <section className="mt-10" aria-labelledby="recent-orders">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-orders" className="text-lg font-semibold">
            Recent orders
          </h2>
          <Link
            href="/admin/orders"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="rounded-2xl border py-16 text-center text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="divide-y rounded-2xl border">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/order/${order.id}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate font-medium">{order.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatOrderNumber(order.id)} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                  <p className="w-24 text-right text-sm font-semibold tabular-nums">
                    {formatNaira(Number(order.totalAmount))}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
