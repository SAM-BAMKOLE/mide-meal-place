import { getDashboardStats } from "@/lib/data/admin"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  DollarSign,
  Users,
  ShoppingBag,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react"
import Link from "next/link"

export async function AdminDashboardContent() {
  const stats = await getDashboardStats()
  const recentOrders = stats.recentOrders

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back to your restaurant admin panel
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          trend={stats.totalOrderTrend}
          icon={ShoppingBag}
          color="text-primary"
        />
        <StatCard
          title="Total Revenue"
          value={`₦${stats.totalRevenue.toLocaleString()}`}
          trend={stats.totalRevenueTrend}
          icon={DollarSign}
          color="text-green-600"
        />
        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          trend={stats.customerTrend}
          icon={Users}
          color="text-blue-600"
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          trend={stats.pendingOrderTrend}
          icon={Clock}
          color="text-yellow-600"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Orders</CardTitle>
              <a
                href="/admin/orders"
                className="text-sm font-medium text-primary hover:underline"
              >
                View All
              </a>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-10">Order ID</TableHead>
                    <TableHead className="h-10">Customer</TableHead>
                    <TableHead className="h-10">Amount</TableHead>
                    <TableHead className="h-10">Status</TableHead>
                    <TableHead className="h-10">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-xs">
                        {order.id.slice(0, 8)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {order.customerName}
                      </TableCell>
                      <TableCell>
                        ₦{order.totalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            order.status === "PAID" ? "secondary" : "outline"
                          }
                        >
                          {order.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  {recentOrders.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No orders yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/admin/items"
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
              >
                <span className="text-sm font-medium">Add Menu Item</span>
                <span className="text-muted-foreground">Create new item</span>
              </Link>
              <Link
                href="/admin/categories"
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
              >
                <span className="text-sm font-medium">Manage Categories</span>
                <span className="text-muted-foreground">Organize menu</span>
              </Link>
              <Link
                href="/admin/orders"
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent"
              >
                <span className="text-sm font-medium">View All Orders</span>
                <span className="text-muted-foreground">Order management</span>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  trend,
  icon: Icon,
  color,
}: {
  title: string
  value: string | number
  trend?: string
  icon: any
  color: string
}) {
  return (
    <Card className="rounded-xl border bg-card p-6">
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-normal">{title}</CardTitle>
            <CardFooter className="mt-2 flex items-center gap-1 text-xs">
              <TrendingUp
                className={cn("h-4 w-4", trend && "text-green-600")}
              />
              {trend && <span>{trend}</span>}
            </CardFooter>
          </div>
          <Icon className={cn("h-6 w-6", color)} />
        </div>
        <div className="mt-4">
          <CardTitle className="text-2xl font-bold">{value}</CardTitle>
        </div>
      </CardContent>
    </Card>
  )
}
