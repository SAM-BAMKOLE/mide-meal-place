"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { toast } from "sonner"

interface Order {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  status: string
  paymentStatus: string
  totalAmount: number
  createdAt: string
  orderItems?: {
    quantity: number
    menuItem?: {
      name: string
    }
  }[]
}

interface UseOrdersReturn {
  orders: Order[]
  loading: boolean
  statusFilter: string
  setStatusFilter: (val: string) => void
  updateOrderStatus: (orderId: string, newStatus: string) => void
}

const POLLING_INTERVAL = 10000 // 10 seconds

export function useOrders(): UseOrdersReturn {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("")
  const previousOrdersRef = useRef<Order[]>([])
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (statusFilter) params.set("status", statusFilter)
      const res = await fetch(`/api/admin/orders?${params.toString()}`)
      if (!res.ok) throw new Error("Failed to fetch orders")
      const data = await res.json()
      const newOrders = data.orders || []

      // Detect status changes and notify
      if (previousOrdersRef.current.length > 0) {
        newOrders.forEach((newOrder: Order) => {
          const oldOrder = previousOrdersRef.current.find(
            (o) => o.id === newOrder.id
          )
          if (oldOrder && oldOrder.status !== newOrder.status) {
            toast(
              `Order #${newOrder.id.slice(0, 8)} status changed to ${newOrder.status.replace("_", " ")}`
            )
          }
        })
      }
      previousOrdersRef.current = newOrders

      setOrders(newOrders)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    fetchOrders()

    // Set up polling for real-time updates
    pollIntervalRef.current = setInterval(fetchOrders, POLLING_INTERVAL)

    // Cleanup on unmount
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
    }
  }, [fetchOrders])

  // Stop polling when window is hidden to save resources
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current)
          pollIntervalRef.current = null
        }
      } else if (pollIntervalRef.current === null) {
        pollIntervalRef.current = setInterval(fetchOrders, POLLING_INTERVAL)
        fetchOrders()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [fetchOrders])

  const updateOrderStatus = useCallback(
    async (orderId: string, newStatus: string) => {
      try {
        const res = await fetch(`/api/admin/orders/${orderId}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        })
        if (!res.ok) throw new Error("Failed to update order")
        const updated = await res.json()
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: updated.status } : o
          )
        )
        toast.success("Order status updated")
      } catch (error) {
        toast.error("Failed to update order status")
        console.error(error)
      }
    },
    []
  )

  return { orders, loading, statusFilter, setStatusFilter, updateOrderStatus }
}
