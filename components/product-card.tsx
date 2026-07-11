"use client"

import type { Product } from "@/lib/db/schema"
import { ShoppingBag } from "lucide-react"

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""

function buildWhatsAppLink(product: Product) {
  const lines = [
    `Hi! I want to buy this item from bro thrift:`,
    ``,
    `*${product.name}*`,
    `Price: $${product.price}`,
    product.size ? `Size: ${product.size}` : "",
    product.condition ? `Condition: ${product.condition}` : "",
    `Item #${product.id}`,
  ].filter(Boolean)
  const text = encodeURIComponent(lines.join("\n"))
  const base = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : "https://wa.me/"
  return `${base}?text=${text}`
}

export function ProductCard({ product }: { product: Product }) {
  function handleBuy() {
    const url = buildWhatsAppLink(product)
    if (typeof window !== "undefined" && window.self !== window.top) {
      window.open(url, "_blank", "noopener,noreferrer")
    } else {
      window.location.href = url
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <img
          src={product.imageUrl || "/placeholder.svg?height=600&width=450&query=thrift%20clothing%20item"}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          crossOrigin="anonymous"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground">
          {product.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-pretty font-semibold leading-tight">{product.name}</h3>
          <span className="shrink-0 font-display text-xl text-primary">{"$" + product.price}</span>
        </div>
        {product.description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        ) : null}
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {product.size ? <span className="rounded-md bg-muted px-2 py-1">Size {product.size}</span> : null}
          {product.condition ? <span className="rounded-md bg-muted px-2 py-1">{product.condition}</span> : null}
        </div>
        <button
          type="button"
          onClick={handleBuy}
          className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <ShoppingBag className="h-4 w-4" />
          Buy on WhatsApp
        </button>
      </div>
    </article>
  )
}
