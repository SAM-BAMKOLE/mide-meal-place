import type { Metadata } from "next";
import { AdminCategoriesContent } from "./CategoriesContent";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return <AdminCategoriesContent />;
}
