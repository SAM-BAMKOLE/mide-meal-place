import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/orders";

const imageUrl = z.string().trim().url().nullish();

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).nullish(),
  image: imageUrl,
  isActive: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
});

export const menuItemSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).nullish(),
  price: z.number().positive().max(10_000_000),
  categoryId: z.string().min(1),
  image: imageUrl,
  isAvailable: z.boolean().optional(),
  displayOrder: z.number().int().min(0).optional(),
});

export const orderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    paymentStatus: z.enum(["PENDING", "SUCCESS", "FAILED"]).optional(),
  })
  .refine((value) => value.status || value.paymentStatus, { message: "Nothing to update" });
