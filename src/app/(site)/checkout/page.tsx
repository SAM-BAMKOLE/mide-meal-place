import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order with secure payment.",
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
