"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, ShoppingBag } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createOrder } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { EmptyState } from "@/components/shared/EmptyState";
import { FormField, fieldProps } from "@/components/shared/FormField";
import { PageHeader } from "@/components/shared/PageHeader";
import { PriceSummary } from "@/components/shared/PriceSummary";
import { useCart } from "@/hooks/use-cart";
import { useSession } from "@/lib/auth/client";
import { DELIVERY_FEE } from "@/lib/config";
import { formatNaira } from "@/lib/utils";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name"),
  customerEmail: z.string().trim().email("Enter a valid email address"),
  customerPhone: z
    .string()
    .trim()
    .regex(/^0\d{10}$/, "Enter an 11-digit number, e.g. 08012345678"),
  customerAddress: z.string().trim().min(10, "Enter your full delivery address"),
  notes: z.string().trim().optional(),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm() {
  const { state, subtotal } = useCart();
  const { items } = state;
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const total = subtotal + DELIVERY_FEE;

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerAddress: "",
      notes: "",
    },
  });

  // Fill in what we already know, without overwriting anything typed.
  const userName = session?.user.name;
  const userEmail = session?.user.email;

  useEffect(() => {
    if (userName && !getValues("customerName")) setValue("customerName", userName);
    if (userEmail && !getValues("customerEmail")) setValue("customerEmail", userEmail);
  }, [userName, userEmail, getValues, setValue]);

  async function onSubmit(values: CheckoutValues) {
    setIsSubmitting(true);
    try {
      const result = await createOrder({
        ...values,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: Number(item.price),
        })),
        totalAmount: total,
      });

      if (result.error || !result.paymentUrl) {
        toast.error(result.error || "We couldn't start the payment. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // The cart is cleared once payment is confirmed, so a cancelled payment keeps it.
      // The button stays disabled while the browser leaves the page.
      window.location.assign(result.paymentUrl);
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Add a meal before checking out."
      >
        <ButtonLink href="/menu">Browse the menu</ButtonLink>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader title="Checkout" description="Tell us where to bring your food." />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid items-start gap-10 lg:grid-cols-[1fr_22rem]"
      >
        <fieldset disabled={isSubmitting} className="space-y-10">
          <section className="space-y-5">
            <h2 className="text-lg font-semibold">Contact</h2>
            <FormField id="customerName" label="Full name" error={errors.customerName?.message}>
              <Input
                {...fieldProps("customerName", errors.customerName?.message)}
                {...register("customerName")}
                autoComplete="name"
                className="h-11"
              />
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="customerEmail" label="Email" error={errors.customerEmail?.message}>
                <Input
                  {...fieldProps("customerEmail", errors.customerEmail?.message)}
                  {...register("customerEmail")}
                  type="email"
                  autoComplete="email"
                  className="h-11"
                />
              </FormField>
              <FormField
                id="customerPhone"
                label="Phone number"
                error={errors.customerPhone?.message}
              >
                <Input
                  {...fieldProps("customerPhone", errors.customerPhone?.message)}
                  {...register("customerPhone")}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={11}
                  placeholder="08012345678"
                  className="h-11"
                />
              </FormField>
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="text-lg font-semibold">Delivery</h2>
            <FormField
              id="customerAddress"
              label="Delivery address"
              error={errors.customerAddress?.message}
              hint="Include the street, area and a nearby landmark."
            >
              <Textarea
                {...fieldProps("customerAddress", errors.customerAddress?.message)}
                {...register("customerAddress")}
                autoComplete="street-address"
                rows={3}
              />
            </FormField>
            <FormField id="notes" label="Order notes" aside="Optional">
              <Textarea
                id="notes"
                {...register("notes")}
                rows={2}
                placeholder="Extra pepper, no onions, call on arrival…"
              />
            </FormField>
          </section>
        </fieldset>

        <aside className="rounded-2xl border p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Your order</h2>
          <ul className="my-5 max-h-64 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <li key={item.menuItemId} className="flex justify-between gap-4 text-sm">
                <span>
                  <span className="text-muted-foreground">{item.quantity} × </span>
                  {item.name}
                </span>
                <span className="shrink-0 tabular-nums">
                  {formatNaira(Number(item.price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <PriceSummary subtotal={subtotal} deliveryFee={DELIVERY_FEE} className="border-t pt-4" />
          <Button
            type="submit"
            className="mt-6 h-12 w-full rounded-full text-base"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Opening payment…" : `Pay ${formatNaira(total)}`}
          </Button>
          <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-5 text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            You&apos;ll pay on Monnify&apos;s secure page by card, bank transfer or USSD.
          </p>
        </aside>
      </form>
    </div>
  );
}
