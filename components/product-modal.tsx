"use client"

import type { Product } from "@/lib/db/schema"
import { X, ShoppingBag } from "lucide-react"
import { useEffect } from "react"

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

export function ProductModal({ product, isOpen, onClose }: { product: Product; isOpen: boolean; onClose: () => void }) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      document.addEventListener("keydown", handleEscape)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = "auto"
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  function handleBuy() {
    const url = buildWhatsAppLink(product)
    if (typeof window !== "undefined" && window.self !== window.top) {
      window.open(url, "_blank", "noopener,noreferrer")
    } else {
      window.location.href = url
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 backdrop-blur transition-colors hover:bg-muted"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image section */}
        <div className="aspect-[3/4] w-full overflow-hidden bg-muted">
          <img
            src={product.imageUrl || "/placeholder.svg?height=800&width=600&query=thrift%20clothing"}
            alt={product.name}
            className="h-full w-full object-cover"
            crossOrigin="anonymous"
          />
        </div>

        {/* Details section */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Category badge */}
          <div>
            <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary uppercase tracking-wider">
              {product.category}
            </span>
          </div>

          {/* Title and price */}
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">${product.price}</p>
          </div>

          {/* Description with white lines */}
          <div className="space-y-3 border-t border-b border-white/20 py-4">
            <p className="text-base leading-relaxed text-foreground/90">{product.description || "No description available."}</p>
          </div>

          {/* Attributes grid with white separator lines */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Item Details</h3>
            <div className="grid grid-cols-2 gap-4">
              {product.size && (
                <div className="space-y-1 border-l-2 border-white/30 pl-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Size</p>
                  <p className="text-lg font-medium text-foreground">{product.size}</p>
                </div>
              )}
              {product.condition && (
                <div className="space-y-1 border-l-2 border-white/30 pl-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Condition</p>
                  <p className="text-lg font-medium text-foreground">{product.condition}</p>
                </div>
              )}
            </div>
          </div>

          {/* Seller info with white line separator */}
          <div className="space-y-3 border-t border-white/20 pt-4">
            <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Seller Info</h3>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-white font-bold">
                {product.userId?.charAt(0).toUpperCase() || "B"}
              </div>
              <div>
                <p className="font-semibold text-foreground">bro Seller</p>
                <p className="text-xs text-muted-foreground">Verified seller • Ships worldwide</p>
              </div>
            </div>
          </div>

          {/* Customer reviews placeholder with white separator */}
          <div className="space-y-3 border-t border-white/20 pt-4">
            <h3 className="font-semibold text-foreground text-sm uppercase tracking-wider">Customer Feedback</h3>
            <div className="space-y-3">
              {["This piece is fire 🔥", "Exactly as described!", "Great quality thrift find"].map((review, i) => (
                <div key={i} className="flex gap-2 text-sm">
                  <span className="text-primary">★</span>
                  <p className="text-foreground/80">{review}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row pt-4">
            <button
              type="button"
              onClick={handleBuy}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <ShoppingBag className="h-5 w-5" />
              Buy Now on WhatsApp
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center rounded-xl border border-border px-6 py-3.5 font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
