import type { Metadata } from "next";
import { AdminOrdersContent } from "./OrdersContent";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return <AdminOrdersContent />;
}
