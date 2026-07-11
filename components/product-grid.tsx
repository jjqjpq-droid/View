import type { Product } from "@/lib/db/schema"
import { ProductCard } from "./product-card"

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
        <p className="font-display text-2xl text-foreground">The rack is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          No pieces have dropped yet. Check back soon for fresh fits.
        </p>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
