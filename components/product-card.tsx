"use client"

import type { Product } from "@/lib/db/schema"
import { useState } from "react"
import { ProductModal } from "./product-modal"

export function ProductCard({ product }: { product: Product }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <article
        onClick={() => setIsModalOpen(true)}
        className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all hover:shadow-lg hover:scale-105"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={product.imageUrl || "/placeholder.svg?height=600&width=450&query=thrift%20clothing%20item"}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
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
          <p className="mt-auto text-xs font-medium text-primary opacity-75">Click to view details</p>
        </div>
      </article>
      <ProductModal product={product} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
