"use server"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { products, type Product } from "@/lib/db/schema"
import { and, desc, eq } from "drizzle-orm"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  return session.user.id
}

// --- Public reads (storefront) ---------------------------------------------

export async function getAvailableProducts(): Promise<Product[]> {
  return db.select().from(products).where(eq(products.sold, false)).orderBy(desc(products.createdAt))
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const rows = await db.select().from(products).where(eq(products.id, id)).limit(1)
  return rows[0]
}

// --- Admin reads / writes (scoped by userId) -------------------------------

export async function getMyProducts(): Promise<Product[]> {
  const userId = await getUserId()
  return db.select().from(products).where(eq(products.userId, userId)).orderBy(desc(products.createdAt))
}

export type ProductInput = {
  name: string
  description: string
  category: string
  size: string
  condition: string
  price: number
  imageUrl: string
}

export async function createProduct(input: ProductInput) {
  const userId = await getUserId()
  await db.insert(products).values({
    userId,
    name: input.name.trim(),
    description: input.description.trim(),
    category: input.category.trim() || "Other",
    size: input.size.trim(),
    condition: input.condition.trim() || "Good",
    price: Math.max(0, Math.round(input.price)),
    imageUrl: input.imageUrl.trim(),
  })
  revalidatePath("/")
  revalidatePath("/admin")
}

export async function updateProduct(id: number, input: ProductInput) {
  const userId = await getUserId()
  await db
    .update(products)
    .set({
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim() || "Other",
      size: input.size.trim(),
      condition: input.condition.trim() || "Good",
      price: Math.max(0, Math.round(input.price)),
      imageUrl: input.imageUrl.trim(),
    })
    .where(and(eq(products.id, id), eq(products.userId, userId)))
  revalidatePath("/")
  revalidatePath("/admin")
}

export async function toggleSold(id: number, sold: boolean) {
  const userId = await getUserId()
  await db
    .update(products)
    .set({ sold })
    .where(and(eq(products.id, id), eq(products.userId, userId)))
  revalidatePath("/")
  revalidatePath("/admin")
}

export async function deleteProduct(id: number) {
  const userId = await getUserId()
  await db.delete(products).where(and(eq(products.id, id), eq(products.userId, userId)))
  revalidatePath("/")
  revalidatePath("/admin")
}
