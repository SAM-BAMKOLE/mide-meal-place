"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/use-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useForm } from "react-hook-form"
import { Plus, Edit2, Trash2 } from "lucide-react"
import { useItems } from "@/hooks/use-items"
import { formatNaira } from "@/lib/utils"
import { ImageUpload } from "@/components/shared/ImageUpload"

const menuItemSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.preprocess(
    (val) => (typeof val === "string" ? parseFloat(val) : val),
    z.number().min(0, "Price must be positive")
  ),
  categoryId: z.string().min(1, "Please select a category"),
  image: z.string().optional(),
  isAvailable: z.boolean().default(true),
  displayOrder: z.preprocess(
    (val) => (typeof val === "string" ? parseInt(val, 10) : val),
    z.number().default(0)
  ),
})

type MenuItemFormValues = {
  name: string
  description: string
  price: number
  categoryId: string
  image?: string
  isAvailable: boolean
  displayOrder: number
}

export function AdminItemsContent() {
  const {
    items,
    categories,
    loading,
    refetch,
    createItem,
    updateItem,
    deleteItem,
    toggleAvailability,
  } = useItems()
  const { toast } = useToast()

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      categoryId: "",
      image: "",
      isAvailable: true,
      displayOrder: 0,
    },
  })

  useEffect(() => {
    if (editingId) {
      const item = items.find((i) => i.id === editingId)
      if (item) {
        form.reset({
          name: item.name,
          description: item.description || "",
          price: Number(item.price),
          categoryId: item.categoryId,
          image: item.image || "",
          isAvailable: item.isAvailable,
          displayOrder: item.displayOrder,
        })
      }
    } else {
      form.reset({
        name: "",
        description: "",
        price: 0,
        categoryId: "",
        image: "",
        isAvailable: true,
        displayOrder: 0,
      })
    }
  }, [editingId, items, form])

  const onSubmit = async (values: MenuItemFormValues) => {
    setIsSubmitting(true)
    try {
      if (editingId) {
        await updateItem(editingId, {
          name: values.name,
          description: values.description,
          price: values.price,
          categoryId: values.categoryId,
          image: values.image || undefined,
          isAvailable: values.isAvailable,
          displayOrder: values.displayOrder,
        })
        toast("Menu item updated")
      } else {
        await createItem({
          name: values.name,
          description: values.description,
          price: values.price,
          categoryId: values.categoryId,
          image: values.image || undefined,
          isAvailable: values.isAvailable,
          displayOrder: values.displayOrder,
        })
        toast("Menu item created")
      }
      setOpen(false)
      setEditingId(null)
      refetch()
    } catch (error) {
      toast("Failed to save menu item")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return
    try {
      await deleteItem(id)
      toast("Menu item deleted")
      refetch()
    } catch (error) {
      toast("Failed to delete menu item")
    }
  }

  const handleToggle = async (id: string, isAvailable: boolean) => {
    try {
      await toggleAvailability(id, !isAvailable)
      refetch()
    } catch (error) {
      toast.error("Failed to update availability")
    }
  }

  const handleImageUpload = (url: string) => {
    form.setValue("image", url)
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="h-64 animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Menu Items</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your restaurant menu
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null)
            setOpen(true)
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Item
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Menu Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="text-center">Image</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-center">Available</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No menu items found
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-center">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-xs">
                          📷
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {item.category?.name || "Uncategorized"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatNaira(Number(item.price))}
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={item.isAvailable}
                        onCheckedChange={() =>
                          handleToggle(item.id, item.isAvailable)
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        onClick={() => {
                          setEditingId(item.id)
                          setOpen(true)
                        }}
                        aria-label="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
            <DialogDescription>
              Manage menu items for your restaurant
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit as any)}
            className="space-y-4 p-4"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Item Name
                </label>
                <Input
                  placeholder="e.g. Jollof Rice"
                  {...form.register("name")}
                  disabled={isSubmitting}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Category
                </label>
                <Select
                  onValueChange={(value) =>
                    value && form.setValue("categoryId", value)
                  }
                  value={form.getValues("categoryId")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.categoryId && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.categoryId.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Price (₦)
                </label>
                <Input
                  type="number"
                  placeholder="0"
                  {...form.register("price")}
                  disabled={isSubmitting}
                />
                {form.formState.errors.price && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.price.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Description
                </label>
                <Input
                  placeholder="Describe the dish..."
                  {...form.register("description")}
                  disabled={isSubmitting}
                />
                {form.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm leading-none font-medium">
                Menu Item Image
              </label>
              <ImageUpload
                currentUrl={form.getValues("image")}
                endpoint="menuItemImage"
                onUploadComplete={handleImageUpload}
                label="Upload Menu Item Image"
              />
            </div>

            <div className="flex items-center gap-4 pt-4">
              <label className="flex cursor-pointer items-center gap-2">
                <Switch
                  checked={form.getValues("isAvailable")}
                  onCheckedChange={(checked) =>
                    form.setValue("isAvailable", checked)
                  }
                />
                Available
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Display Order
              </label>
              <Input
                type="number"
                placeholder="0"
                {...form.register("displayOrder")}
                disabled={isSubmitting}
              />
            </div>

            <DialogFooter className="border-t pt-6">
              <Button
                type="button"
                onClick={() => setOpen(false)}
                variant="outline"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
