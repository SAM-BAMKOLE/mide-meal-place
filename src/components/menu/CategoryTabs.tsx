import { cn } from "@/lib/utils"
import type { Category } from "@/types/menu"

export const ALL_CATEGORIES = "all"

interface CategoryTabsProps {
  categories: Category[]
  activeCategoryId: string
  onCategoryChange: (categoryId: string) => void
  totalCount?: number
  /** Optional control shown beside the pills, e.g. a search box. */
  trailing?: React.ReactNode
}

export function CategoryTabs({
  categories,
  activeCategoryId,
  onCategoryChange,
  totalCount,
  trailing,
}: CategoryTabsProps) {
  const options = [
    { id: ALL_CATEGORIES, name: "All", count: totalCount },
    ...categories.map(({ id, name, _count }) => ({
      id,
      name,
      count: _count?.menuItems,
    })),
  ]

  return (
    <div className="sticky top-16 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:gap-6">
        <div
          role="group"
          aria-label="Menu categories"
          className="scrollbar-hide -m-1 flex min-w-0 gap-2 overflow-x-auto p-1"
        >
          {options.map((option) => {
            const isActive = option.id === activeCategoryId

            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(option.id)}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-muted text-foreground hover:bg-border"
                )}
              >
                {option.name}
                {option.count !== undefined && (
                  <span className="text-xs tabular-nums opacity-60">
                    {option.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {trailing && (
          <div className="order-first shrink-0 md:order-none md:w-72">
            {trailing}
          </div>
        )}
      </div>
    </div>
  )
}
