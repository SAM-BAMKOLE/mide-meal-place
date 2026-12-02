/** Prisma returns prices as Decimal, which can't be passed to Client Components. */
export function toMenuItem<T extends { price: unknown }>(item: T): Omit<T, "price"> & { price: number } {
  return { ...item, price: Number(item.price) };
}
