"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navigation = [
  { name: "Dashboard", href: "/admin", icon: "📊" },
  { name: "Menu Items", href: "/admin/items", icon: "🍽️" },
  { name: "Categories", href: "/admin/categories", icon: "📂" },
  { name: "Orders", href: "/admin/orders", icon: "🧾" },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-16 border-r bg-background transition-all duration-300 lg:relative lg:w-72",
          collapsed && "lg:w-16"
        )}
      >
        <div className="flex items-center gap-2 border-b px-4 py-4">
          <span className="text-xl font-bold text-primary">Mide's</span>
          {!collapsed && <span className="text-xl font-bold">Meal Place</span>}
        </div>
        <nav className="flex-1 space-y-2 p-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <span>{item.icon}</span>
                {!collapsed && item.name}
              </Link>
            )
          })}
        </nav>
        <div className="border-t p-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Collapse sidebar"
          >
            {collapsed ? "▶" : "◀"}
          </button>
          <Link
            href="/"
            className="mt-4 block text-sm text-muted-foreground hover:text-foreground"
          >
            Visit Store
          </Link>
        </div>
      </aside>

      <div className="flex-1 lg:pl-72">{children}</div>
    </div>
  )
}

function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(" ")
}
