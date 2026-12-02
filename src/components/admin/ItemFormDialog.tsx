"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormField, fieldProps } from "@/components/shared/FormField";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { NativeSelect, type SelectOption } from "@/components/shared/NativeSelect";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const itemSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters"),
  description: z.string().trim().max(500, "Keep it under 500 characters"),
  price: z.number({ message: "Enter a price" }).positive("The price must be above ₦0"),
  categoryId: z.string().min(1, "Choose a category"),
  image: z.string(),
  isAvailable: z.boolean(),
  displayOrder: z.number({ message: "Enter a number" }).int("Use a whole number").min(0, "Use 0 or more"),
});

export type ItemFormValues = z.infer<typeof itemSchema>;

interface ItemFormDialogProps {
  /** Pass the item to edit, or leave it out to create a new one. */
  item?: Partial<ItemFormValues>;
  categoryOptions: SelectOption[];
  onSubmit: (values: ItemFormValues) => Promise<void>;
  onClose: () => void;
}

/** Mount it only while it's open, so the form always starts fresh. */
export function ItemFormDialog({ item, categoryOptions, onSubmit, onClose }: ItemFormDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      price: item?.price ?? ("" as unknown as number), // empty box instead of 0
      categoryId: item?.categoryId ?? "",
      image: item?.image ?? "",
      isAvailable: item?.isAvailable ?? true,
      displayOrder: item?.displayOrder ?? 0,
    },
  });

  async function submit(values: ItemFormValues) {
    setIsSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } catch {
      toast.error("Couldn't save the dish. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Edit dish" : "Add a dish"}</DialogTitle>
          <DialogDescription>This is what customers see on your menu.</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
          <FormField id="name" label="Name" error={errors.name?.message}>
            <Input
              {...fieldProps("name", errors.name?.message)}
              {...register("name")}
              placeholder="e.g. Smoky jollof rice"
              disabled={isSaving}
            />
          </FormField>

          <div className="grid items-start gap-5 sm:grid-cols-2">
            <FormField id="categoryId" label="Category" error={errors.categoryId?.message}>
              <NativeSelect
                {...fieldProps("categoryId", errors.categoryId?.message)}
                {...register("categoryId")}
                placeholder="Choose a category"
                options={categoryOptions}
                disabled={isSaving}
              />
            </FormField>
            <FormField id="price" label="Price (₦)" error={errors.price?.message}>
              <Input
                {...fieldProps("price", errors.price?.message)}
                {...register("price", { valueAsNumber: true })}
                type="number"
                min={0}
                step="50"
                inputMode="decimal"
                placeholder="3500"
                disabled={isSaving}
              />
            </FormField>
          </div>

          <FormField id="description" label="Description" aside="Optional" error={errors.description?.message}>
            <Textarea
              {...fieldProps("description", errors.description?.message)}
              {...register("description")}
              rows={3}
              placeholder="What's in it, and what it's served with"
              disabled={isSaving}
            />
          </FormField>

          <div className="space-y-2">
            <p className="text-sm font-medium">Photo</p>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUpload
                  endpoint="menuItemImage"
                  currentUrl={field.value}
                  onUploadComplete={field.onChange}
                  label="Upload a photo"
                />
              )}
            />
          </div>

          <div className="grid grid-cols-2 items-start gap-4">
            <FormField
              id="displayOrder"
              label="Display order"
              hint="Lower numbers appear first."
              error={errors.displayOrder?.message}
            >
              <Input
                {...fieldProps("displayOrder", errors.displayOrder?.message)}
                {...register("displayOrder", { valueAsNumber: true })}
                type="number"
                min={0}
                inputMode="numeric"
                disabled={isSaving}
              />
            </FormField>
            <div className="space-y-2">
              <p className="text-sm font-medium" id="available-label">
                Available to order
              </p>
              <Controller
                control={control}
                name="isAvailable"
                render={({ field }) => (
                  <Switch
                    aria-labelledby="available-label"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isSaving}
                  />
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : "Save dish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
