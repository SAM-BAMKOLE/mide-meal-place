"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number | string;
  image: string | null;
  categoryId: string;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string } | null;
}

interface Category {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  displayOrder: number;
  isActive: boolean;
}

interface UseItemsReturn {
  items: MenuItem[];
  categories: Category[];
  loading: boolean;
  refetch: () => void;
  createItem: (data: any) => Promise<void>;
  updateItem: (id: string, data: any) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  toggleAvailability: (id: string, isAvailable: boolean) => Promise<void>;
}

export function useItems(): UseItemsReturn {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [itemsRes, catsRes] = await Promise.all([
        fetch("/api/admin/menu-items"),
        fetch("/api/admin/categories"),
      ]);
      const itemsData = await itemsRes.json();
      const catsData = await catsRes.json();
      setItems(itemsData.items || []);
      setCategories(catsData.categories || []);
    } catch (error) {
      toast.error("Failed to load menu items");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createItem = useCallback(async (data: any) => {
    const res = await fetch("/api/admin/menu-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create item");
    await fetchData();
  }, [fetchData]);

  const updateItem = useCallback(async (id: string, data: any) => {
    const res = await fetch(`/api/admin/menu-items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update item");
    await fetchData();
  }, [fetchData]);

  const deleteItem = useCallback(async (id: string) => {
    const res = await fetch(`/api/admin/menu-items/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete item");
    await fetchData();
  }, [fetchData]);

  const toggleAvailability = useCallback(async (id: string, isAvailable: boolean) => {
    const res = await fetch(`/api/admin/menu-items/${id}/availability`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable }),
    });
    if (!res.ok) throw new Error("Failed to toggle availability");
    await fetchData();
  }, [fetchData]);

  return { items, categories, loading, refetch: fetchData, createItem, updateItem, deleteItem, toggleAvailability };
}