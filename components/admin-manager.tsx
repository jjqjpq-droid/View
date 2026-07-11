"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import type { Product } from "@/lib/db/schema"
import {
  createProduct,
  updateProduct,
  deleteProduct,
  toggleSold,
  type ProductInput,
} from "@/app/actions/products"
import { authClient } from "@/lib/auth-client"
import { Plus, Pencil, Trash2, LogOut, Check, RotateCcw, X } from "lucide-react"

const CATEGORIES = ["Tops", "Bottoms", "Outerwear", "Dresses", "Shoes", "Accessories", "Other"]
const CONDITIONS = ["New", "Like New", "Good", "Fair"]

const EMPTY: ProductInput = {
  name: "",
  description: "",
  category: "Tops",
  size: "",
  condition: "Good",
  price: 0,
  imageUrl: "",
}

export function AdminManager({ initialProducts, userName }: { initialProducts: Product[]; userName: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [form, setForm] = useState<ProductInput>(EMPTY)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  function resetForm() {
    setForm(EMPTY)
    setEditingId(null)
    setError(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError("Name is required")
      return
    }
    setError(null)
    startTransition(async () => {
      if (editingId != null) {
        await updateProduct(editingId, form)
      } else {
        await createProduct(form)
      }
      resetForm()
      router.refresh()
    })
  }

  function handleEdit(p: Product) {
    setEditingId(p.id)
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      size: p.size,
      condition: p.condition,
      price: p.price,
      imageUrl: p.imageUrl,
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      await deleteProduct(id)
      if (editingId === id) resetForm()
      router.refresh()
    })
  }

  function handleToggleSold(p: Product) {
    startTransition(async () => {
      await toggleSold(p.id, !p.sold)
      router.refresh()
    })
  }

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/sign-in")
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Admin</p>
          <h1 className="font-display text-4xl">Manage the rack</h1>
          <p className="mt-1 text-sm text-muted-foreground">Signed in as {userName}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </header>

      {/* Add / edit form */}
      <form
        onSubmit={handleSubmit}
        className="mb-10 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm"
      >
        <h2 className="mb-4 font-display text-2xl">{editingId != null ? "Edit piece" : "Add a piece"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="Vintage Levi's Denim Jacket"
            />
          </Field>
          <Field label="Price (USD)">
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="input"
            />
          </Field>
          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Condition">
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="input"
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Size">
            <input
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className="input"
              placeholder="M, 32, UK 9..."
            />
          </Field>
          <Field label="Image URL">
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="input"
              placeholder="https://..."
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input min-h-24 resize-y"
                placeholder="Condition notes, fit, era, flaws..."
              />
            </Field>
          </div>
        </div>

        {form.imageUrl ? (
          <img
            src={form.imageUrl || "/placeholder.svg"}
            alt="Preview"
            className="mt-4 h-40 w-32 rounded-lg object-cover"
            crossOrigin="anonymous"
          />
        ) : null}

        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {editingId != null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId != null ? "Save changes" : "Add piece"}
          </button>
          {editingId != null ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 font-medium transition-colors hover:bg-muted"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {/* Product list */}
      <h2 className="mb-4 font-display text-2xl">Your pieces ({initialProducts.length})</h2>
      {initialProducts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
          No pieces yet. Add your first one above.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {initialProducts.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-3 text-card-foreground"
            >
              <img
                src={p.imageUrl || "/placeholder.svg?height=80&width=64&query=clothing"}
                alt={p.name}
                className="h-20 w-16 shrink-0 rounded-lg object-cover"
                crossOrigin="anonymous"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold">{p.name}</p>
                  {p.sold ? (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      Sold
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  {"$" + p.price} · {p.category}
                  {p.size ? ` · Size ${p.size}` : ""} · {p.condition}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <IconBtn label={p.sold ? "Mark available" : "Mark sold"} onClick={() => handleToggleSold(p)}>
                  {p.sold ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                </IconBtn>
                <IconBtn label="Edit" onClick={() => handleEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </IconBtn>
                <IconBtn label="Delete" onClick={() => handleDelete(p.id)} danger>
                  <Trash2 className="h-4 w-4" />
                </IconBtn>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  )
}

function IconBtn({
  children,
  label,
  onClick,
  danger,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-lg border border-border transition-colors hover:bg-muted ${
        danger ? "text-destructive hover:bg-destructive/10" : ""
      }`}
    >
      {children}
    </button>
  )
}
