"use client";

import { useState } from "react";
import { Pencil, Plus, Soup, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ItemFormDialog, type ItemFormValues } from "@/components/admin/ItemFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { FoodImage } from "@/components/shared/FoodImage";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useItems } from "@/hooks/use-items";
import { formatNaira } from "@/lib/utils";

type DialogState = { mode: "create" } | { mode: "edit"; id: string } | null;

export function AdminItemsContent() {
  const { items, categories, loading, refetch, createItem, updateItem, deleteItem, toggleAvailability } =
    useItems();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);

  const editing = dialog?.mode === "edit" ? items.find((item) => item.id === dialog.id) : undefined;
  // Show category names, not IDs, in the form's dropdown.
  const categoryOptions = categories.map((category) => ({ value: category.id, label: category.name }));

  async function save(values: ItemFormValues) {
    const data = {
      name: values.name,
      description: values.description || undefined,
      price: values.price,
      categoryId: values.categoryId,
      image: values.image || undefined,
      isAvailable: values.isAvailable,
      displayOrder: values.displayOrder,
    };

    if (dialog?.mode === "edit") await updateItem(dialog.id, data);
    else await createItem(data);

    toast.success(dialog?.mode === "edit" ? "Dish updated" : "Dish added");
    await refetch();
  }

  async function setAvailable(id: string, isAvailable: boolean) {
    try {
      await toggleAvailability(id, isAvailable);
      await refetch();
    } catch {
      toast.error("Couldn't update availability.");
    }
  }

  async function remove({ id }: { id: string; name: string }) {
    try {
      await deleteItem(id);
      toast.success("Dish deleted");
      await refetch();
    } catch {
      toast.error("Couldn't delete it. A dish with past orders can't be deleted, so switch it off instead.");
    }
  }

  return (
    <>
      <PageHeader
        compact
        title="Menu items"
        description="Add dishes, change prices and mark what's sold out."
        action={
          <Button
            type="button"
            className="h-10 rounded-full px-5"
            onClick={() => setDialog({ mode: "create" })}
            disabled={loading || categories.length === 0}
          >
            <Plus className="size-4" />
            Add dish
          </Button>
        }
      />

      {!loading && categories.length === 0 && (
        <p className="mb-6 rounded-xl bg-muted px-4 py-3 text-sm">Add a category first, then you can add dishes to it.</p>
      )}

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl bg-muted" aria-busy="true" />
      ) : items.length === 0 ? (
        <EmptyState icon={Soup} title="No dishes yet" description="Add your first dish and it will appear on the menu." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Dish</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Available</TableHead>
                <TableHead className="pr-5 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <FoodImage src={item.image} alt="" sizes="44px" />
                      </div>
                      <p className="font-medium">{item.name}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.category?.name ?? "No category"}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {formatNaira(Number(item.price))}
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      aria-label={`${item.name} is available`}
                      checked={item.isAvailable}
                      onCheckedChange={(checked) => setAvailable(item.id, checked)}
                    />
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDialog({ mode: "edit", id: item.id })}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setPendingDelete({ id: item.id, name: item.name })}
                        aria-label={`Delete ${item.name}`}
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
        <ItemFormDialog
          item={
            editing && {
              name: editing.name,
              description: editing.description ?? "",
              price: Number(editing.price),
              categoryId: editing.categoryId,
              image: editing.image ?? "",
              isAvailable: editing.isAvailable,
              displayOrder: editing.displayOrder,
            }
          }
          categoryOptions={categoryOptions}
          onSubmit={save}
          onClose={() => setDialog(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title={`Delete “${pendingDelete.name}”?`}
          description="This removes the dish from your menu. It can't be undone."
          confirmLabel="Delete dish"
          onConfirm={() => remove(pendingDelete)}
          onClose={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
