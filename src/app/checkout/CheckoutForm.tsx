"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useCart } from "@/hooks/use-cart";
import type { CartItem } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatNaira } from "@/lib/utils";
import { CreditCard, Truck, Shield, User, Mail, Phone, MapPin } from "lucide-react";
import { createOrder } from "@/actions/checkout";

const DELIVERY_FEE = 1000;

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Please enter a valid email address"),
  customerPhone: z.string().min(11, "Please enter a valid phone number").max(11, "Phone number must be 11 digits"),
  customerAddress: z.string().min(10, "Please enter a complete delivery address"),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart() as { items: CartItem[]; subtotal: number; clearCart: () => void };
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = subtotal + (items.length > 0 ? DELIVERY_FEE : 0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <h2 className="text-2xl font-semibold">Your cart is empty</h2>
          <p className="text-muted-foreground mt-2">Add some meals to proceed to checkout.</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true);
    try {
      const result = await createOrder({
        ...data,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: Number(item.price),
        })),
        totalAmount: total,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.paymentUrl) {
        clearCart();
        window.location.href = result.paymentUrl;
        return;
      }

      toast.error("Failed to initiate payment. Please try again.");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="text-muted-foreground mt-1">Complete your order below</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Full Name</Label>
                  <Input
                    id="customerName"
                    placeholder="John Doe"
                    {...register("customerName")}
                    disabled={isSubmitting}
                    aria-invalid={errors.customerName ? "true" : "false"}
                    aria-describedby={errors.customerName ? "name-error" : undefined}
                  />
                  {errors.customerName && (
                    <p id="name-error" className="text-sm text-destructive" role="alert">
                      {errors.customerName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email Address</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    placeholder="john@example.com"
                    {...register("customerEmail")}
                    disabled={isSubmitting}
                    aria-invalid={errors.customerEmail ? "true" : "false"}
                    aria-describedby={errors.customerEmail ? "email-error" : undefined}
                  />
                  {errors.customerEmail && (
                    <p id="email-error" className="text-sm text-destructive" role="alert">
                      {errors.customerEmail.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    type="tel"
                    placeholder="08012345678"
                    maxLength={11}
                    {...register("customerPhone")}
                    disabled={isSubmitting}
                    aria-invalid={errors.customerPhone ? "true" : "false"}
                    aria-describedby={errors.customerPhone ? "phone-error" : undefined}
                  />
                  {errors.customerPhone && (
                    <p id="phone-error" className="text-sm text-destructive" role="alert">
                      {errors.customerPhone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerAddress">Delivery Address</Label>
                  <Input
                    id="customerAddress"
                    placeholder="123 Lagos Street, Victoria Island, Lagos"
                    {...register("customerAddress")}
                    disabled={isSubmitting}
                    aria-invalid={errors.customerAddress ? "true" : "false"}
                    aria-describedby={errors.customerAddress ? "address-error" : undefined}
                  />
                  {errors.customerAddress && (
                    <p id="address-error" className="text-sm text-destructive" role="alert">
                      {errors.customerAddress.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Order Notes (Optional)</Label>
                  <Input
                    id="notes"
                    placeholder="E.g., Extra spicy, no onions, call on arrival..."
                    {...register("notes")}
                    disabled={isSubmitting}
                  />
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-accent transition-colors">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-6 w-6 text-primary" />
                    <span className="font-medium">Monnify Secure Payment</span>
                  </div>
                  <span className="ml-auto text-sm text-muted-foreground">
                    Cards, Bank Transfer, USSD
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  You will be redirected to Monnify's secure payment page to complete your payment.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between text-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-muted-foreground text-xs">
                        Qty: {item.quantity} × {formatNaira(Number(item.price))}
                      </p>
                    </div>
                    <span className="font-semibold whitespace-nowrap">
                      {formatNaira(Number(item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Truck className="h-4 w-4" />
                    Delivery Fee
                  </span>
                  <span>{formatNaira(DELIVERY_FEE)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatNaira(total)}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)}>
                <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "Processing..." : `Pay ${formatNaira(total)}`}
                </Button>
              </form>

              <p className="text-xs text-muted-foreground text-center">
                By placing this order, you agree to our{" "}
                <a href="/terms" className="underline hover:text-foreground">Terms of Service</a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}