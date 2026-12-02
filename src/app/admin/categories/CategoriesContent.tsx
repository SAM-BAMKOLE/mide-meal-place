"use client";

import { useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CategoryFormDialog, type CategoryFormValues } from "@/components/admin/CategoryFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { FoodImage } from "@/components/shared/FoodImage";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCategories } from "@/hooks/use-categories";

type DialogState = { mode: "create" } | { mode: "edit"; id: string } | null;

export function AdminCategoriesContent() {
  const { categories, loading, refetch, createCategory, updateCategory, deleteCategory } = useCategories();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const editing = dialog?.mode === "edit" ? categories.find((category) => category.id === dialog.id) : undefined;

  async function save(values: CategoryFormValues) {
    const data = {
      name: values.name,
      description: values.description || undefined,
      image: values.image || undefined,
      isActive: values.isActive,
      displayOrder: values.displayOrder,
    };

    if (dialog?.mode === "edit") await updateCategory(dialog.id, data);
    else await createCategory(data);

    toast.success(dialog?.mode === "edit" ? "Category updated" : "Category added");
    await refetch();
  }

  async function toggleActive(id: string, isActive: boolean) {
    try {
      await updateCategory(id, { isActive });
      await refetch();
    } catch {
      toast.error("Couldn't update the category.");
    }
  }

  async function remove({ id }: { id: string; name: string }) {
    try {
      await deleteCategory(id);
      toast.success("Category deleted");
      await refetch();
    } catch {
      toast.error("Couldn't delete it. A category that still has dishes can't be deleted.");
    }
  }

  return (
    <>
      <PageHeader
        compact
        title="Categories"
        description="Group your dishes so customers can find them."
        action={
          <Button type="button" className="h-10 rounded-full px-5" onClick={() => setDialog({ mode: "create" })}>
            <Plus className="size-4" />
            Add category
          </Button>
        }
      />

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-muted" aria-busy="true" />
      ) : categories.length === 0 ? (
        <EmptyState icon={Tags} title="No categories yet" description="Add your first category, then fill it with dishes.">
          <Button type="button" className="h-11 rounded-full px-6" onClick={() => setDialog({ mode: "create" })}>
            Add category
          </Button>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Category</TableHead>
                <TableHead className="text-right">Dishes</TableHead>
                <TableHead className="text-center">Visible</TableHead>
                <TableHead className="pr-5 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <FoodImage src={category.image} alt="" sizes="44px" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">{category.name}</p>
                        {category.description && (
                          <p className="max-w-xs truncate text-xs text-muted-foreground">{category.description}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{category._count?.menuItems ?? 0}</TableCell>
                  <TableCell className="text-center">
                    <Switch
                      aria-label={`Show ${category.name} on the menu`}
                      checked={category.isActive}
                      onCheckedChange={(checked) => toggleActive(category.id, checked)}
                    />
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDialog({ mode: "edit", id: category.id })}
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setPendingDelete({ id: category.id, name: category.name })}
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {dialog && (dialog.mode === "create" || editing) && (
        <CategoryFormDialog
          category={
            editing && {
              id: editing.id,
              name: editing.name,
              description: editing.description ?? "",
              image: editing.image ?? "",
              isActive: editing.isActive,
              displayOrder: editing.displayOrder,
            }
          }
          onSubmit={save}
          onClose={() => setDialog(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`Delete “${pendingDelete.name}”?`}
          description="This can't be undone. Dishes in this category must be moved or deleted first."
          confirmLabel="Delete category"
          onConfirm={() => remove(pendingDelete)}
          onClose={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
