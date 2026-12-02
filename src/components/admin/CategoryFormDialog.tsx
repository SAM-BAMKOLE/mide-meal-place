"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { FormField, fieldProps } from "@/components/shared/FormField";
import { ImageUpload } from "@/components/shared/ImageUpload";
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

const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters"),
  description: z.string().trim().max(300, "Keep it under 300 characters"),
  image: z.string(),
  isActive: z.boolean(),
  displayOrder: z.number({ message: "Enter a number" }).int("Use a whole number").min(0, "Use 0 or more"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormDialogProps {
  /** Pass the category to edit, or leave it out to create a new one. */
  category?: Partial<CategoryFormValues> & { id: string };
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onClose: () => void;
}

/** Mount it only while it's open, so the form always starts fresh. */
export function CategoryFormDialog({ category, onSubmit, onClose }: CategoryFormDialogProps) {
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
      isActive: category?.isActive ?? true,
      displayOrder: category?.displayOrder ?? 0,
    },
  });

  async function submit(values: CategoryFormValues) {
    setIsSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } catch {
      toast.error("Couldn't save the category. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "Add category"}</DialogTitle>
          <DialogDescription>Categories group dishes on your menu.</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
          <FormField id="name" label="Name" error={errors.name?.message}>
            <Input
              {...fieldProps("name", errors.name?.message)}
              {...register("name")}
              placeholder="e.g. Rice dishes"
              disabled={isSaving}
            />
          </FormField>

          <FormField
            id="description"
            label="Description"
            aside="Optional"
            error={errors.description?.message}
          >
            <Textarea
              {...fieldProps("description", errors.description?.message)}
              {...register("description")}
              rows={2}
              placeholder="A short line shown on your menu"
              disabled={isSaving}
            />
          </FormField>

          <div className="space-y-2">
            <p className="text-sm font-medium">Image</p>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUpload
                  endpoint="categoryImage"
                  currentUrl={field.value}
                  onUploadComplete={field.onChange}
                  label="Upload a category image"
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
              <p className="text-sm font-medium" id="active-label">
                Visible on menu
              </p>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <Switch
                    aria-labelledby="active-label"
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
              {isSaving ? "Saving…" : "Save category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
