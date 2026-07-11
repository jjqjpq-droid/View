import Link from "next/link"
import { getAvailableProducts } from "@/app/actions/products"
import { HeroCarousel } from "@/components/hero-carousel"
import { ProductGrid } from "@/components/product-grid"
import { Shield } from "lucide-react"

export default async function HomePage() {
  const products = await getAvailableProducts()

  return (
    <main className="min-h-dvh bg-background">
      <HeroCarousel />

      <section id="shop" className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">The Drop</p>
            <h2 className="text-balance font-display text-4xl sm:text-5xl">Shop the rack</h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Every piece is one-of-one. Tap buy and finish the deal on WhatsApp.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {products.length} {products.length === 1 ? "piece" : "pieces"} available
          </p>
        </header>

        <ProductGrid products={products} />
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
          <p className="font-display text-2xl">bro</p>
          <p className="text-sm text-muted-foreground">Secondhand fits, first-rate style.</p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Shield className="h-4 w-4" />
            Admin
          </Link>
        </div>
      </footer>
    </main>
  )
}
