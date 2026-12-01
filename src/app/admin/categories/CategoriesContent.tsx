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
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/use-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useForm } from "react-hook-form"
import { Plus, Edit2, Trash2 } from "lucide-react"
import { ImageUpload } from "@/components/shared/ImageUpload"
import { useCategories } from "@/hooks/use-categories"
import { formatNaira } from "@/lib/utils"

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  image: z.string().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().default(0),
})

type CategoryFormValues = z.infer<typeof categorySchema>

export function AdminCategoriesContent() {
  const {
    categories,
    loading,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useCategories()
  const { toast } = useToast()

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema) as any,
    defaultValues: {
      name: "",
      description: "",
      image: "",
      isActive: true,
      displayOrder: 0,
    },
  })

  useEffect(() => {
    if (editingId) {
      const cat = categories.find((c) => c.id === editingId)
      if (cat) {
        form.reset({
          name: cat.name,
          description: cat.description || "",
          image: cat.image || "",
          isActive: cat.isActive,
          displayOrder: cat.displayOrder,
        })
      }
    } else {
      form.reset({
        name: "",
        description: "",
        image: "",
        isActive: true,
        displayOrder: 0,
      })
    }
  }, [editingId, categories, form])

  const onSubmit = async (values: CategoryFormValues) => {
    setIsSubmitting(true)
    try {
      if (editingId) {
        await updateCategory(editingId, {
          name: values.name,
          description: values.description,
          image: values.image || undefined,
          isActive: values.isActive,
          displayOrder: values.displayOrder,
        })
        toast.success("Category updated")
      } else {
        await createCategory({
          name: values.name,
          description: values.description,
          image: values.image || undefined,
        })
        toast.success("Category created")
      }
      setOpen(false)
      setEditingId(null)
      refetch()
    } catch (error) {
      toast.error("Failed to save category")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return
    try {
      await deleteCategory(id)
      toast.success("Category deleted")
      refetch()
    } catch (error) {
      toast.error("Failed to delete category")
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
          <h1 className="text-3xl font-bold">Menu Categories</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your menu categories
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null)
            setOpen(true)
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="text-center">Image</TableHead>
                <TableHead className="text-center">Items</TableHead>
                <TableHead className="text-center">Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No categories found
                  </TableCell>
                </TableRow>
              ) : (
                categories.map((cat) => (
                  <TableRow key={cat.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell className="text-center">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-xs">
                          📷
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs">
                      {cat._count?.menuItems || 0}
                    </TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={cat.isActive}
                        onCheckedChange={() => {
                          updateCategory(cat.id, { isActive: !cat.isActive })
                          refetch()
                        }}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        onClick={() => {
                          setEditingId(cat.id)
                          setOpen(true)
                        }}
                        aria-label="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={() => handleDelete(cat.id)}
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
              {editingId ? "Edit Category" : "Add Category"}
            </DialogTitle>
            <DialogDescription>Manage menu categories</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit as any)}
            className="space-y-4 p-4"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Category Name
                </label>
                <Input
                  placeholder="e.g. Rice Dishes"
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
                  Description
                </label>
                <Input
                  placeholder="Describe this category..."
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
                Category Image
              </label>
              <ImageUpload
                currentUrl={form.getValues("image")}
                endpoint="categoryImage"
                onUploadComplete={handleImageUpload}
                label="Upload Category Image"
              />
            </div>

            <div className="flex items-center gap-4 pt-4">
              <label className="flex cursor-pointer items-center gap-2">
                <Switch
                  checked={form.getValues("isActive")}
                  onCheckedChange={(checked) =>
                    form.setValue("isActive", checked)
                  }
                />
                Active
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
                {isSubmitting ? "Saving..." : "Save Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
