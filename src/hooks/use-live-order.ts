"use client";

import { useEffect, useState } from "react";
import type { OrderDetails } from "@/lib/orders";

const REFRESH_MS = 10_000;

export type OrderProblem = "not-found" | "forbidden" | "unreachable";

/**
 * Loads an order and refreshes it until `isFinal` returns true.
 * Pauses in background tabs and keeps the last good data if a refresh fails.
 * `isFinal` must be a stable function, so define it outside your component.
 */
export function useLiveOrder(orderId: string, isFinal: (order: OrderDetails) => boolean) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [problem, setProblem] = useState<OrderProblem | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isLoading = false;
    let isDone = false;

    async function load() {
      clearTimeout(timer);
      if (isDone || isLoading || document.hidden) return;
      isLoading = true;

      try {
        const response = await fetch(`/api/orders/${orderId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 404 || response.status === 403) {
          isDone = true;
          setProblem(response.status === 404 ? "not-found" : "forbidden");
        } else if (!response.ok) {
          setProblem("unreachable");
        } else {
          const data: OrderDetails = await response.json();
          isDone = isFinal(data);
          setOrder(data);
          setProblem(null);
        }
      } catch {
        if (!controller.signal.aborted) setProblem("unreachable");
      } finally {
        isLoading = false;
      }

      if (!isDone && !controller.signal.aborted) timer = setTimeout(load, REFRESH_MS);
    }

    document.addEventListener("visibilitychange", load);
    load();

    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [orderId, isFinal]);

  return { order, problem };
}
