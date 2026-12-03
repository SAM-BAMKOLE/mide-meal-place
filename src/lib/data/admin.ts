import { prisma, OrderStatus, PaymentStatus } from "@/lib/prisma"
import { serializePrisma } from "@/lib/data/serialize"

export async function getDashboardStats() {
  const [
    totalOrders,
    totalRevenue,
    totalCustomers,
    pendingOrders,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      where: { paymentStatus: "SUCCESS" as PaymentStatus },
      _sum: { totalAmount: true },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count({ where: { status: "PENDING_PAYMENT" as OrderStatus } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { orderItems: true },
      where: { paymentStatus: { not: "FAILED" as PaymentStatus } },
    }),
  ])

  return {
    totalOrders,
    totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
    totalCustomers,
    pendingOrders,
    recentOrders: serializePrisma(recentOrders),
    totalOrderTrend: "+12%",
    totalRevenueTrend: "+8%",
    customerTrend: "+5%",
    pendingOrderTrend: "-2%",
  }
}

export async function getOrders(page = 1, limit = 20, status?: OrderStatus) {
  const where = status ? { status } : {}
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        orderItems: { include: { menuItem: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.order.count({ where }),
  ])

  return {
    orders: serializePrisma(orders),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getOrderById(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderItems: { include: { menuItem: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  })
  return order ? serializePrisma(order) : null
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status, ...(paymentStatus ? { paymentStatus } : {}) },
  })
  return serializePrisma(order)
}

export async function getMenuItemsAdmin(
  page = 1,
  limit = 20,
  search?: string,
  categoryId?: string
) {
  const where: any = {}
  if (search) where.name = { contains: search, mode: "insensitive" }
  if (categoryId) where.categoryId = categoryId

  const [items, total] = await Promise.all([
    prisma.menuItem.findMany({
      where,
      orderBy: { displayOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.menuItem.count({ where }),
  ])

  return {
    items: serializePrisma(items),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getCategoriesAdmin() {
  return prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { menuItems: true } },
    },
  })
}

export async function createCategory(data: {
  name: string
  description?: string
  image?: string
}) {
  return prisma.category.create({ data })
}

export async function updateCategory(
  id: string,
  data: {
    name?: string
    description?: string
    image?: string
    isActive?: boolean
    displayOrder?: number
  }
) {
  return prisma.category.update({ where: { id }, data })
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({ where: { id } })
}

export async function createMenuItem(data: {
  name: string
  description?: string
  price: number
  image?: string
  categoryId: string
  isAvailable?: boolean
  displayOrder?: number
}) {
  return prisma.menuItem.create({ data })
}

export async function updateMenuItem(
  id: string,
  data: {
    name?: string
    description?: string
    price?: number
    image?: string
    categoryId?: string
    isAvailable?: boolean
    displayOrder?: number
  }
) {
  return prisma.menuItem.update({ where: { id }, data })
}

export async function deleteMenuItem(id: string) {
  return prisma.menuItem.delete({ where: { id } })
}

export async function toggleMenuItemAvailability(
  id: string,
  isAvailable: boolean
) {
  return prisma.menuItem.update({ where: { id }, data: { isAvailable } })
}
