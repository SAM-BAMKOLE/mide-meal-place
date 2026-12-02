import type { Metadata } from "next";
import { CartPageContent } from "./CartPageContent";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review your order and proceed to checkout.",
};

export default function CartPage() {
  return <CartPageContent />;
}
