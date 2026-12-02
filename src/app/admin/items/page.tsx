import type { Metadata } from "next";
import { AdminItemsContent } from "./ItemsContent";

export const metadata: Metadata = { title: "Menu items" };

export default function AdminItemsPage() {
  return <AdminItemsContent />;
}
