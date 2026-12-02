"use client";

import { Lock, SearchX, WifiOff } from "lucide-react";
import { ButtonLink } from "@/components/shared/ButtonLink";
import { EmptyState } from "@/components/shared/EmptyState";
import type { OrderProblem } from "@/hooks/use-live-order";

/** Shown while an order loads, or when it can't be shown. */
export function OrderState({
  problem,
  returnTo,
}: {
  problem: OrderProblem | null;
  returnTo: string;
}) {
  if (problem === "forbidden") {
    return (
      <EmptyState
        icon={Lock}
        title="Sign in to see this order"
        description="Use the account the order was placed with."
      >
        <ButtonLink href={`/signin?callbackUrl=${encodeURIComponent(returnTo)}`}>
          Sign in
        </ButtonLink>
      </EmptyState>
    );
  }

  if (problem === "not-found") {
    return (
      <EmptyState
        icon={SearchX}
        title="Order not found"
        description="Check the link, or look in your order history."
      >
        <ButtonLink href="/orders">My orders</ButtonLink>
        <ButtonLink href="/menu" variant="outline">
          Browse the menu
        </ButtonLink>
      </EmptyState>
    );
  }

  if (problem === "unreachable") {
    return (
      <EmptyState
        icon={WifiOff}
        title="Trying to reconnect"
        description="We couldn't load your order. We'll keep trying while this page is open."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6" aria-busy="true">
      <span className="sr-only">Loading your order</span>
      <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      <div className="h-48 animate-pulse rounded-2xl bg-muted" />
    </div>
  );
}
